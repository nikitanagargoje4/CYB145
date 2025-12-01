<?php
require_once __DIR__ . '/cors.php';
require_once __DIR__ . '/../config/leads-database.php';

session_start();

// Check authentication
if (!isset($_SESSION['admin_id'])) {
    http_response_code(401);
    echo json_encode(['success' => false, 'message' => 'Not authenticated']);
    exit;
}

$database = new LeadsDatabase();
$db = $database->getConnection();

$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'POST') {
    $data = json_decode(file_get_contents("php://input"));
    
    if (empty($data->spreadsheetUrl)) {
        http_response_code(400);
        echo json_encode(['success' => false, 'message' => 'Spreadsheet URL is required']);
        exit;
    }
    
    $spreadsheetUrl = $data->spreadsheetUrl;
    
    // Convert Google Sheets URL to CSV export URL
    $csvUrl = convertToCSVUrl($spreadsheetUrl);
    
    if (!$csvUrl) {
        http_response_code(400);
        echo json_encode(['success' => false, 'message' => 'Invalid Google Sheets URL']);
        exit;
    }
    
    try {
        // Fetch CSV data
        $csvData = fetchCSVData($csvUrl);
        
        if (!$csvData) {
            http_response_code(500);
            echo json_encode(['success' => false, 'message' => 'Failed to fetch spreadsheet data. Make sure the sheet is publicly accessible.']);
            exit;
        }
        
        // Parse CSV
        $rows = parseCSV($csvData);
        
        if (count($rows) < 2) {
            http_response_code(400);
            echo json_encode(['success' => false, 'message' => 'Spreadsheet appears to be empty or has no data rows']);
            exit;
        }
        
        // First row is headers
        $headers = array_shift($rows);
        $headers = array_map('trim', $headers);
        $headers = array_map('strtolower', $headers);
        
        // Import leads
        $result = importLeads($db, $headers, $rows);
        
        http_response_code(200);
        echo json_encode([
            'success' => true,
            'message' => 'Import completed',
            'data' => $result
        ]);
        
    } catch (Exception $e) {
        http_response_code(500);
        echo json_encode([
            'success' => false,
            'message' => 'Import failed: ' . $e->getMessage()
        ]);
    }
    
} else {
    http_response_code(405);
    echo json_encode(['success' => false, 'message' => 'Method not allowed']);
}

function convertToCSVUrl($url) {
    // Extract sheet ID from various Google Sheets URL formats
    $pattern = '/\/d\/([a-zA-Z0-9-_]+)/';
    if (preg_match($pattern, $url, $matches)) {
        $sheetId = $matches[1];
        
        // Extract GID if present
        $gidPattern = '/[#&]gid=([0-9]+)/';
        $gid = '0';
        if (preg_match($gidPattern, $url, $gidMatches)) {
            $gid = $gidMatches[1];
        }
        
        return "https://docs.google.com/spreadsheets/d/{$sheetId}/export?format=csv&gid={$gid}";
    }
    
    return false;
}

function fetchCSVData($csvUrl) {
    $ch = curl_init();
    curl_setopt_array($ch, [
        CURLOPT_URL => $csvUrl,
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_FOLLOWLOCATION => true,
        CURLOPT_SSL_VERIFYPEER => true,
        CURLOPT_TIMEOUT => 30,
        CURLOPT_MAXREDIRS => 5
    ]);
    
    $csvData = curl_exec($ch);
    $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
    curl_close($ch);
    
    if ($httpCode !== 200) {
        return false;
    }
    
    return $csvData;
}

function parseCSV($csvData) {
    $lines = explode("\n", trim($csvData));
    $rows = array_map('str_getcsv', $lines);
    
    // Remove empty rows
    $rows = array_filter($rows, function($row) {
        return !empty(array_filter($row));
    });
    
    return array_values($rows);
}

function importLeads($db, $headers, $rows) {
    $imported = 0;
    $skipped = 0;
    $errors = [];
    
    // Map common column name variations
    $columnMap = [
        'name' => ['name', 'full name', 'fullname', 'contact name'],
        'email' => ['email', 'email address', 'e-mail'],
        'phone' => ['phone', 'phone number', 'telephone', 'mobile'],
        'company' => ['company', 'organization', 'organisation', 'business'],
        'subject' => ['subject', 'topic', 'inquiry subject'],
        'message' => ['message', 'description', 'details', 'inquiry', 'comment', 'comments'],
        'status' => ['status', 'lead status'],
        'source' => ['source', 'lead source'],
        'notes' => ['notes', 'note', 'remarks']
    ];
    
    // Find column indices
    $nameIdx = findColumnIndex($headers, $columnMap['name']);
    $emailIdx = findColumnIndex($headers, $columnMap['email']);
    $phoneIdx = findColumnIndex($headers, $columnMap['phone']);
    $companyIdx = findColumnIndex($headers, $columnMap['company']);
    $subjectIdx = findColumnIndex($headers, $columnMap['subject']);
    $messageIdx = findColumnIndex($headers, $columnMap['message']);
    $statusIdx = findColumnIndex($headers, $columnMap['status']);
    $notesIdx = findColumnIndex($headers, $columnMap['notes']);
    
    if ($nameIdx === false || $emailIdx === false || $messageIdx === false) {
        throw new Exception('Required columns not found. Spreadsheet must have: Name, Email, and Message columns');
    }
    
    foreach ($rows as $index => $row) {
        $rowNum = $index + 2; // +2 because: arrays are 0-indexed and we skip header row
        
        try {
            $name = isset($row[$nameIdx]) ? trim($row[$nameIdx]) : '';
            $email = isset($row[$emailIdx]) ? trim($row[$emailIdx]) : '';
            $phone = $phoneIdx !== false && isset($row[$phoneIdx]) ? trim($row[$phoneIdx]) : '';
            $company = $companyIdx !== false && isset($row[$companyIdx]) ? trim($row[$companyIdx]) : '';
            $subject = $subjectIdx !== false && isset($row[$subjectIdx]) ? trim($row[$subjectIdx]) : '';
            $message = $messageIdx !== false && isset($row[$messageIdx]) ? trim($row[$messageIdx]) : '';
            $status = $statusIdx !== false && isset($row[$statusIdx]) ? strtolower(trim($row[$statusIdx])) : 'new';
            $notes = $notesIdx !== false && isset($row[$notesIdx]) ? trim($row[$notesIdx]) : '';
            
            // Validate required fields
            if (empty($name) || empty($email) || empty($message)) {
                $errors[] = "Row {$rowNum}: Missing required field(s)";
                $skipped++;
                continue;
            }
            
            // Validate email
            if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
                $errors[] = "Row {$rowNum}: Invalid email format";
                $skipped++;
                continue;
            }
            
            // Validate status
            $validStatuses = ['new', 'contacted', 'qualified', 'converted', 'closed'];
            if (!in_array($status, $validStatuses)) {
                $status = 'new';
            }
            
            // Check for duplicate (by email)
            $checkQuery = "SELECT COUNT(*) as count FROM contact_submissions_v2 WHERE email = :email";
            $checkStmt = $db->prepare($checkQuery);
            $checkStmt->bindParam(':email', $email);
            $checkStmt->execute();
            $exists = $checkStmt->fetch(PDO::FETCH_ASSOC)['count'] > 0;
            
            if ($exists) {
                $errors[] = "Row {$rowNum}: Email already exists in database";
                $skipped++;
                continue;
            }
            
            // Insert lead
            $query = "INSERT INTO contact_submissions_v2 
                      (name, email, phone, company, subject, message, status, source, notes) 
                      VALUES (:name, :email, :phone, :company, :subject, :message, :status, :source, :notes)";
            
            $stmt = $db->prepare($query);
            $source = 'spreadsheet';
            
            $stmt->bindParam(':name', $name);
            $stmt->bindParam(':email', $email);
            $stmt->bindParam(':phone', $phone);
            $stmt->bindParam(':company', $company);
            $stmt->bindParam(':subject', $subject);
            $stmt->bindParam(':message', $message);
            $stmt->bindParam(':status', $status);
            $stmt->bindParam(':source', $source);
            $stmt->bindParam(':notes', $notes);
            
            if ($stmt->execute()) {
                $imported++;
            } else {
                $errors[] = "Row {$rowNum}: Database insert failed";
                $skipped++;
            }
            
        } catch (Exception $e) {
            $errors[] = "Row {$rowNum}: " . $e->getMessage();
            $skipped++;
        }
    }
    
    return [
        'total_rows' => count($rows),
        'imported' => $imported,
        'skipped' => $skipped,
        'errors' => array_slice($errors, 0, 10) // Return first 10 errors
    ];
}

function findColumnIndex($headers, $variations) {
    foreach ($variations as $variation) {
        $index = array_search($variation, $headers);
        if ($index !== false) {
            return $index;
        }
    }
    return false;
}
?>
