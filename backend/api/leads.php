<?php
// Enable CORS and set headers
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');

// Handle preflight requests
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

// Database configuration
$host = "localhost";
$dbname = "cybaemtech_contact_form_v2";
$username = "cybaemtech_contact_user_v2";
$password = "Cybaem@2025";

try {
    // Create database connection
    $db = new PDO("mysql:host=$host;dbname=$dbname;charset=utf8", $username, $password);
    $db->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    
    $method = $_SERVER['REQUEST_METHOD'];
    $action = isset($_GET['action']) ? $_GET['action'] : '';

    // GET - Fetch leads
    if ($method === 'GET') {
        if ($action === 'single' && isset($_GET['id'])) {
            // Get single lead
            $query = "SELECT * FROM contact_submissions_v2 WHERE id = :id";
            $stmt = $db->prepare($query);
            $stmt->bindParam(':id', $_GET['id'], PDO::PARAM_INT);
            $stmt->execute();
            
            $lead = $stmt->fetch(PDO::FETCH_ASSOC);
            
            if ($lead) {
                echo json_encode(['success' => true, 'data' => $lead]);
            } else {
                http_response_code(404);
                echo json_encode(['success' => false, 'message' => 'Lead not found']);
            }
        } else {
            // Get all leads with optional filters
            $search = isset($_GET['search']) ? $_GET['search'] : '';
            $status = isset($_GET['status']) ? $_GET['status'] : '';
            $entry_source = isset($_GET['entry_source']) ? $_GET['entry_source'] : '';
            
            $page = isset($_GET['page']) ? (int)$_GET['page'] : 1;
            $limit = isset($_GET['limit']) ? (int)$_GET['limit'] : 100;
            $offset = ($page - 1) * $limit;
            
            $whereConditions = [];
            $params = [];
            
            if (!empty($search)) {
                $whereConditions[] = "(name LIKE :search OR email LIKE :search OR phone LIKE :search OR country LIKE :search OR sourcePage LIKE :search OR selectedPlan LIKE :search OR notes LIKE :search)";
                $params[':search'] = "%$search%";
            }
            
            if (!empty($status) && $status !== 'all') {
                $whereConditions[] = "status = :status";
                $params[':status'] = $status;
            }
            
            if (!empty($entry_source) && $entry_source !== 'all') {
                $whereConditions[] = "entry_source = :entry_source";
                $params[':entry_source'] = $entry_source;
            }
            
            $whereClause = count($whereConditions) > 0 ? "WHERE " . implode(" AND ", $whereConditions) : "";
            
            // Get total count
            $countQuery = "SELECT COUNT(*) as total FROM contact_submissions_v2 $whereClause";
            $countStmt = $db->prepare($countQuery);
            foreach ($params as $key => $value) {
                $countStmt->bindValue($key, $value);
            }
            $countStmt->execute();
            $totalResult = $countStmt->fetch(PDO::FETCH_ASSOC);
            $totalRecords = $totalResult ? (int)$totalResult['total'] : 0;
            
            // Get leads
            $query = "SELECT * FROM contact_submissions_v2 $whereClause ORDER BY created_at DESC LIMIT :limit OFFSET :offset";
            $stmt = $db->prepare($query);
            
            foreach ($params as $key => $value) {
                $stmt->bindValue($key, $value);
            }
            $stmt->bindValue(':limit', $limit, PDO::PARAM_INT);
            $stmt->bindValue(':offset', $offset, PDO::PARAM_INT);
            
            $stmt->execute();
            $leads = $stmt->fetchAll(PDO::FETCH_ASSOC);
            
            echo json_encode([
                'success' => true,
                'data' => $leads ?: [],
                'pagination' => [
                    'total' => $totalRecords,
                    'page' => $page,
                    'limit' => $limit,
                    'pages' => $limit > 0 ? ceil($totalRecords / $limit) : 1
                ]
            ]);
        }
    }

    // POST - Create new lead (manual entry or contact form)
    elseif ($method === 'POST') {
        $input = file_get_contents("php://input");
        $data = json_decode($input);
        
        if (json_last_error() !== JSON_ERROR_NONE) {
            http_response_code(400);
            echo json_encode(['success' => false, 'message' => 'Invalid JSON data']);
            exit;
        }
        
        if (empty($data->name) || empty($data->email)) {
            http_response_code(400);
            echo json_encode(['success' => false, 'message' => 'Name and email are required']);
            exit;
        }
        
        $query = "INSERT INTO contact_submissions_v2 (name, email, phone, country, message, sourcePage, selectedPlan, status, entry_source, notes) 
                  VALUES (:name, :email, :phone, :country, :message, :sourcePage, :selectedPlan, :status, :entry_source, :notes)";
        
        $stmt = $db->prepare($query);
        $stmt->bindParam(':name', $data->name);
        $stmt->bindParam(':email', $data->email);
        
        $phone = isset($data->phone) ? $data->phone : '';
        $country = isset($data->country) ? $data->country : null;
        $message = isset($data->message) ? $data->message : null;
        $sourcePage = isset($data->sourcePage) ? $data->sourcePage : null;
        $selectedPlan = isset($data->selectedPlan) ? $data->selectedPlan : null;
        $status = isset($data->status) ? $data->status : 'new';
        $entry_source = isset($data->entry_source) ? $data->entry_source : 'manual';
        $notes = isset($data->notes) ? $data->notes : null;
        
        $stmt->bindParam(':phone', $phone);
        $stmt->bindParam(':country', $country);
        $stmt->bindParam(':message', $message);
        $stmt->bindParam(':sourcePage', $sourcePage);
        $stmt->bindParam(':selectedPlan', $selectedPlan);
        $stmt->bindParam(':status', $status);
        $stmt->bindParam(':entry_source', $entry_source);
        $stmt->bindParam(':notes', $notes);
        
        if ($stmt->execute()) {
            http_response_code(201);
            echo json_encode(['success' => true, 'message' => 'Lead created successfully', 'id' => $db->lastInsertId()]);
        } else {
            http_response_code(500);
            echo json_encode(['success' => false, 'message' => 'Failed to create lead']);
        }
    }

    // PUT - Update lead (status, notes, etc.)
    elseif ($method === 'PUT') {
        $input = file_get_contents("php://input");
        $data = json_decode($input);
        
        if (json_last_error() !== JSON_ERROR_NONE) {
            http_response_code(400);
            echo json_encode(['success' => false, 'message' => 'Invalid JSON data']);
            exit;
        }
        
        if (empty($data->id)) {
            http_response_code(400);
            echo json_encode(['success' => false, 'message' => 'Lead ID is required']);
            exit;
        }
        
        $updates = [];
        $params = [':id' => $data->id];
        
        $allowedFields = ['name', 'email', 'phone', 'country', 'message', 'sourcePage', 'selectedPlan', 'status', 'entry_source', 'notes'];
        
        foreach ($allowedFields as $field) {
            if (isset($data->$field)) {
                $updates[] = "$field = :$field";
                $params[":$field"] = $data->$field;
            }
        }
        
        if (count($updates) === 0) {
            http_response_code(400);
            echo json_encode(['success' => false, 'message' => 'No fields to update']);
            exit;
        }
        
        $query = "UPDATE contact_submissions_v2 SET " . implode(", ", $updates) . " WHERE id = :id";
        $stmt = $db->prepare($query);
        
        foreach ($params as $key => $value) {
            $stmt->bindValue($key, $value);
        }
        
        if ($stmt->execute()) {
            http_response_code(200);
            echo json_encode(['success' => true, 'message' => 'Lead updated successfully']);
        } else {
            http_response_code(500);
            echo json_encode(['success' => false, 'message' => 'Failed to update lead']);
        }
    }

    // DELETE - Delete lead
    elseif ($method === 'DELETE') {
        if (empty($_GET['id'])) {
            http_response_code(400);
            echo json_encode(['success' => false, 'message' => 'Lead ID is required']);
            exit;
        }
        
        $query = "DELETE FROM contact_submissions_v2 WHERE id = :id";
        $stmt = $db->prepare($query);
        $stmt->bindParam(':id', $_GET['id'], PDO::PARAM_INT);
        
        if ($stmt->execute()) {
            echo json_encode(['success' => true, 'message' => 'Lead deleted successfully']);
        } else {
            http_response_code(500);
            echo json_encode(['success' => false, 'message' => 'Failed to delete lead']);
        }
    }

    else {
        http_response_code(405);
        echo json_encode(['success' => false, 'message' => 'Method not allowed']);
    }

} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode([
        'success' => false, 
        'message' => 'Database error',
        'error' => $e->getMessage()
    ]);
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode([
        'success' => false, 
        'message' => 'Server error',
        'error' => $e->getMessage()
    ]);
}
?>