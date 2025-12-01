<?php
require_once __DIR__ . '/config/leads-database.php';

echo "Testing Leads Database Connection...\n\n";

// Check environment variables
echo "Environment Variables:\n";
echo "LEADS_DB_HOST: " . (getenv('LEADS_DB_HOST') ? 'Set' : 'Not set') . "\n";
echo "LEADS_DB_NAME: " . (getenv('LEADS_DB_NAME') ? 'Set' : 'Not set') . "\n";
echo "LEADS_DB_USER: " . (getenv('LEADS_DB_USER') ? 'Set' : 'Not set') . "\n";
echo "LEADS_DB_PASSWORD: " . (getenv('LEADS_DB_PASSWORD') ? 'Set' : 'Not set') . "\n";
echo "LEADS_DB_PORT: " . (getenv('LEADS_DB_PORT') ? 'Set' : 'Not set') . "\n\n";

try {
    echo "Attempting to connect to leads database...\n";
    $database = new LeadsDatabase();
    $db = $database->getConnection();
    
    echo "✅ SUCCESS! Connected to Leads MySQL database!\n\n";
    
    // Get MySQL version
    $stmt = $db->query("SELECT VERSION()");
    $version = $stmt->fetchColumn();
    echo "MySQL Version: $version\n\n";
    
    // List all tables
    echo "Tables in database:\n";
    $stmt = $db->query("SHOW TABLES");
    while ($row = $stmt->fetch(PDO::FETCH_NUM)) {
        echo "  - " . $row[0] . "\n";
    }
    
    // Check if contact_submissions_v2 table exists and show its structure
    echo "\nChecking contact_submissions_v2 table structure:\n";
    $stmt = $db->query("DESCRIBE contact_submissions_v2");
    $columns = $stmt->fetchAll(PDO::FETCH_ASSOC);
    foreach ($columns as $col) {
        echo "  - {$col['Field']} ({$col['Type']})\n";
    }
    
    // Count records
    $stmt = $db->query("SELECT COUNT(*) as total FROM contact_submissions_v2");
    $count = $stmt->fetch(PDO::FETCH_ASSOC)['total'];
    echo "\nTotal records in contact_submissions_v2: $count\n";
    
} catch (Exception $e) {
    echo "❌ ERROR: " . $e->getMessage() . "\n";
    exit(1);
}
?>
