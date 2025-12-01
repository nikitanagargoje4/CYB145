import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardHeader, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { 
  Search, 
  Eye, 
  Trash2, 
  Phone, 
  Mail, 
  Calendar,
  Globe,
  Package,
  RefreshCw,
  Plus,
  Edit,
  Filter,
  Upload,
  FileSpreadsheet,
  Download,
  Hash
} from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { toast } from 'sonner';

interface Lead {
  id: number;
  name: string;
  email: string;
  phone: string;
  country?: string;
  message?: string;
  sourcePage?: string;
  selectedPlan?: string;
  status?: string;
  entry_source?: string;
  notes?: string;
  created_at: string;
}

interface SpreadsheetRow {
  name: string;
  email: string;
  phone?: string;
  country?: string;
  message?: string;
  sourcePage?: string;
  selectedPlan?: string;
}

const API_BASE_URL = '/backend/api/leads.php';

const api = {
  leads: {
    getAll: async (filters?: { search?: string; status?: string; entry_source?: string }) => {
      const params = new URLSearchParams();
      if (filters?.search) params.append('search', filters.search);
      if (filters?.status) params.append('status', filters.status);
      if (filters?.entry_source) params.append('entry_source', filters.entry_source);
      
      const url = `${API_BASE_URL}?${params.toString()}`;
      
      try {
        const response = await fetch(url);
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        return await response.json();
      } catch (error) {
        console.error('API Error:', error);
        throw error;
      }
    },
    create: async (lead: Partial<Lead>) => {
      try {
        const response = await fetch(API_BASE_URL, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(lead),
        });
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        return await response.json();
      } catch (error) {
        console.error('API Error:', error);
        throw error;
      }
    },
    update: async (id: number, updates: Partial<Lead>) => {
      try {
        const response = await fetch(API_BASE_URL, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ id, ...updates }),
        });
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        return await response.json();
      } catch (error) {
        console.error('API Error:', error);
        throw error;
      }
    },
    delete: async (id: number) => {
      try {
        const response = await fetch(`${API_BASE_URL}?id=${id}`, {
          method: 'DELETE'
        });
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        return await response.json();
      } catch (error) {
        console.error('API Error:', error);
        throw error;
      }
    }
  }
};

const statusOptions = [
  { value: 'new', label: 'New', color: 'bg-blue-100 text-blue-800' },
  { value: 'contacted', label: 'Contacted', color: 'bg-green-100 text-green-800' },
  { value: 'qualified', label: 'Qualified', color: 'bg-purple-100 text-purple-800' },
  { value: 'converted', label: 'Converted', color: 'bg-green-100 text-green-800' },
  { value: 'rejected', label: 'Rejected', color: 'bg-red-100 text-red-800' },
];

const entrySourceOptions = [
  { value: 'contact_form', label: 'Contact Form' },
  { value: 'manual', label: 'Manual Entry' },
  { value: 'website', label: 'Website' },
  { value: 'referral', label: 'Referral' },
  { value: 'social_media', label: 'Social Media' },
  { value: 'spreadsheet_import', label: 'Spreadsheet Import' },
];

export const Leads = () => {
  const navigate = useNavigate();
  const [leads, setLeads] = useState<Lead[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sourceFilter, setSourceFilter] = useState('all');
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null);
  const [viewDialogOpen, setViewDialogOpen] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [addDialogOpen, setAddDialogOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [importing, setImporting] = useState(false);
  const [editingLead, setEditingLead] = useState<Lead | null>(null);
  const [newLead, setNewLead] = useState<Partial<Lead>>({
    name: '',
    email: '',
    phone: '',
    country: '',
    message: '',
    sourcePage: '',
    selectedPlan: '',
    status: 'new',
    entry_source: 'manual',
    notes: ''
  });
  const [spreadsheetUrl, setSpreadsheetUrl] = useState('');
  const [importResults, setImportResults] = useState<{
    success: number;
    failed: number;
    errors: string[];
  } | null>(null);

  useEffect(() => {
    loadLeads();
  }, []);

  const loadLeads = async (showLoading = true) => {
    try {
      if (showLoading) {
        setLoading(true);
      } else {
        setRefreshing(true);
      }
      
      const filters: any = {};
      if (searchQuery) filters.search = searchQuery;
      if (statusFilter !== 'all') filters.status = statusFilter;
      if (sourceFilter !== 'all') filters.entry_source = sourceFilter;
      
      const response = await api.leads.getAll(filters);
      
      if (response?.success) {
        setLeads(response.data || []);
      } else {
        setLeads([]);
        toast.error(response?.message || 'Failed to load leads');
      }
    } catch (error: any) {
      console.error('Error loading leads:', error);
      setLeads([]);
      toast.error('Error loading leads');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleViewLead = (lead: Lead) => {
    setSelectedLead(lead);
    setViewDialogOpen(true);
  };

  const handleEditLead = (lead: Lead) => {
    setEditingLead(lead);
    setEditDialogOpen(true);
  };

  const handleAddLead = () => {
    setNewLead({
      name: '',
      email: '',
      phone: '',
      country: '',
      message: '',
      sourcePage: '',
      selectedPlan: '',
      status: 'new',
      entry_source: 'manual',
      notes: ''
    });
    setAddDialogOpen(true);
  };

  const handleProcessSpreadsheet = async () => {
    if (!spreadsheetUrl.trim()) {
      toast.error('Please enter a spreadsheet URL');
      return;
    }

    setImporting(true);
    setImportResults(null);
    
    try {
      // Fetch CSV data from the URL
      const response = await fetch(spreadsheetUrl);
      if (!response.ok) {
        throw new Error('Failed to fetch spreadsheet data');
      }
      
      const csvText = await response.text();
      const rows = parseCSV(csvText);
      
      let successCount = 0;
      let failedCount = 0;
      const errors: string[] = [];

      // Process each row
      for (let i = 0; i < rows.length; i++) {
        const row = rows[i];
        if (row.name && row.email) {
          try {
            await api.leads.create({
              name: row.name,
              email: row.email,
              phone: row.phone || '',
              country: row.country || '',
              message: row.message || '',
              sourcePage: row.sourcePage || '',
              selectedPlan: row.selectedPlan || '',
              status: 'new',
              entry_source: 'spreadsheet_import',
              notes: 'Imported from spreadsheet'
            });
            successCount++;
          } catch (error: any) {
            failedCount++;
            errors.push(`Row ${i + 1}: ${row.name} - ${error.message}`);
          }
        } else {
          failedCount++;
          errors.push(`Row ${i + 1}: Missing name or email`);
        }
      }

      setImportResults({
        success: successCount,
        failed: failedCount,
        errors: errors.slice(0, 10) // Show only first 10 errors
      });

      if (successCount > 0) {
        toast.success(`Successfully imported ${successCount} leads`);
        loadLeads(false);
      }
      if (failedCount > 0) {
        toast.error(`Failed to import ${failedCount} leads`);
      }

    } catch (error: any) {
      toast.error('Error importing spreadsheet: ' + error.message);
      setImportResults({
        success: 0,
        failed: 0,
        errors: [error.message]
      });
    } finally {
      setImporting(false);
    }
  };

  const parseCSV = (csvText: string): SpreadsheetRow[] => {
    const lines = csvText.split('\n').filter(line => line.trim());
    if (lines.length === 0) return [];

    // Parse CSV considering quoted fields
    const parseCSVLine = (line: string): string[] => {
      const result: string[] = [];
      let current = '';
      let inQuotes = false;
      
      for (let i = 0; i < line.length; i++) {
        const char = line[i];
        
        if (char === '"') {
          inQuotes = !inQuotes;
        } else if (char === ',' && !inQuotes) {
          result.push(current.trim());
          current = '';
        } else {
          current += char;
        }
      }
      
      result.push(current.trim());
      return result;
    };

    // Try to detect headers
    const headers = parseCSVLine(lines[0]).map(h => h.trim().toLowerCase().replace(/"/g, ''));
    const rows: SpreadsheetRow[] = [];

    for (let i = 1; i < lines.length; i++) {
      const values = parseCSVLine(lines[i]).map(v => v.trim().replace(/"/g, ''));
      const row: SpreadsheetRow = {
        name: '',
        email: '',
        phone: '',
        country: '',
        message: '',
        sourcePage: '',
        selectedPlan: ''
      };

      headers.forEach((header, index) => {
        const value = values[index] || '';
        switch (header) {
          case 'name':
          case 'full name':
          case 'contact name':
          case 'customer name':
            row.name = value;
            break;
          case 'email':
          case 'email address':
          case 'customer email':
            row.email = value;
            break;
          case 'phone':
          case 'phone number':
          case 'mobile':
          case 'contact number':
            row.phone = value;
            break;
          case 'country':
          case 'location':
          case 'customer country':
            row.country = value;
            break;
          case 'message':
          case 'comments':
          case 'notes':
          case 'description':
            row.message = value;
            break;
          case 'source':
          case 'source page':
          case 'page':
          case 'referral source':
            row.sourcePage = value;
            break;
          case 'plan':
          case 'selected plan':
          case 'service':
          case 'product':
            row.selectedPlan = value;
            break;
        }
      });

      if (row.name && row.email) {
        rows.push(row);
      }
    }

    return rows;
  };

  const handleSaveEdit = async () => {
    if (!editingLead) return;
    
    try {
      const response = await api.leads.update(editingLead.id, editingLead);
      
      if (response.success) {
        toast.success('Lead updated successfully');
        setEditDialogOpen(false);
        setEditingLead(null);
        loadLeads(false);
      } else {
        toast.error(response.message || 'Failed to update lead');
      }
    } catch (error: any) {
      toast.error('Error updating lead');
    }
  };

  const handleSaveNew = async () => {
    if (!newLead.name || !newLead.email) {
      toast.error('Name and email are required');
      return;
    }
    
    try {
      const response = await api.leads.create(newLead);
      
      if (response.success) {
        toast.success('Lead created successfully');
        setAddDialogOpen(false);
        setNewLead({
          name: '',
          email: '',
          phone: '',
          country: '',
          message: '',
          sourcePage: '',
          selectedPlan: '',
          status: 'new',
          entry_source: 'manual',
          notes: ''
        });
        loadLeads(false);
      } else {
        toast.error(response.message || 'Failed to create lead');
      }
    } catch (error: any) {
      toast.error('Error creating lead');
    }
  };

  const handleDeleteLead = async () => {
    if (!deleteId) return;
    
    try {
      const response = await api.leads.delete(deleteId);
      
      if (response.success) {
        toast.success('Lead deleted successfully');
        loadLeads(false);
      } else {
        toast.error(response.message || 'Failed to delete lead');
      }
    } catch (error: any) {
      toast.error('Error deleting lead');
    } finally {
      setDeleteId(null);
    }
  };

  const getStatusBadge = (status: string = 'new') => {
    const statusOption = statusOptions.find(opt => opt.value === status) || statusOptions[0];
    return (
      <Badge variant="secondary" className={statusOption.color}>
        {statusOption.label}
      </Badge>
    );
  };

  const getSourceBadge = (source: string = 'contact_form') => {
    const sourceOption = entrySourceOptions.find(opt => opt.value === source) || entrySourceOptions[0];
    return (
      <Badge variant="outline">
        {sourceOption.label}
      </Badge>
    );
  };

  const exportToCSV = () => {
    const headers = ['ID', 'Name', 'Email', 'Phone', 'Country', 'Status', 'Source', 'Plan', 'Created Date'];
    const csvData = leads.map(lead => [
      lead.id,
      `"${lead.name}"`,
      `"${lead.email}"`,
      `"${lead.phone || ''}"`,
      `"${lead.country || ''}"`,
      `"${lead.status || 'new'}"`,
      `"${lead.entry_source || 'contact_form'}"`,
      `"${lead.selectedPlan || ''}"`,
      `"${new Date(lead.created_at).toLocaleDateString()}"`
    ]);
    
    const csvContent = [headers, ...csvData]
      .map(row => row.join(','))
      .join('\n');
    
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `leads-export-${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
    window.URL.revokeObjectURL(url);
    
    toast.success('Leads exported to CSV');
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Contact Submissions</h1>
          <p className="text-muted-foreground">
            Manage {leads.length} leads from contact_submissions_v2 table
          </p>
        </div>
        <div className="flex gap-2">
          <Button onClick={exportToCSV} variant="outline" className="flex items-center gap-2">
            <Download className="h-4 w-4" />
            Export CSV
          </Button>
          <Button onClick={handleAddLead} className="flex items-center gap-2">
            <Plus className="h-4 w-4" />
            Add Manual Lead
          </Button>
        </div>
      </div>

      {/* Spreadsheet Import Section */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <FileSpreadsheet className="h-5 w-5 text-green-600" />
              <h3 className="text-lg font-semibold">Import from Spreadsheet</h3>
            </div>
            <Badge variant="outline" className="bg-blue-50">
              Total Leads: {leads.length}
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div>
              <Label htmlFor="spreadsheet-url">Spreadsheet URL (CSV format)</Label>
              <div className="flex gap-2 mt-2">
                <Input
                  id="spreadsheet-url"
                  placeholder="https://docs.google.com/spreadsheets/d/.../export?format=csv"
                  value={spreadsheetUrl}
                  onChange={(e) => setSpreadsheetUrl(e.target.value)}
                  className="flex-1"
                />
                <Button 
                  onClick={handleProcessSpreadsheet} 
                  disabled={importing || !spreadsheetUrl.trim()}
                  className="flex items-center gap-2"
                >
                  {importing ? <RefreshCw className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
                  {importing ? 'Importing...' : 'Import'}
                </Button>
              </div>
            </div>
            
            {importResults && (
              <div className="p-4 border rounded-lg bg-gray-50">
                <h4 className="font-semibold mb-2">Import Results:</h4>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div className="text-green-600">
                    ✅ Success: {importResults.success}
                  </div>
                  <div className="text-red-600">
                    ❌ Failed: {importResults.failed}
                  </div>
                </div>
                {importResults.errors.length > 0 && (
                  <div className="mt-3">
                    <h5 className="font-medium mb-1">Errors ({importResults.errors.length}):</h5>
                    <div className="max-h-32 overflow-y-auto text-xs space-y-1">
                      {importResults.errors.map((error, index) => (
                        <div key={index} className="text-red-600 py-1 border-b border-red-100">
                          {error}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            <div className="text-sm text-muted-foreground space-y-2">
              <p><strong>Supported formats:</strong> CSV files from Google Sheets, Excel, etc.</p>
              <p><strong>Required columns:</strong> Name, Email</p>
              <p><strong>Optional columns:</strong> Phone, Country, Message, Source Page, Selected Plan</p>
              <div className="mt-2 p-3 bg-blue-50 rounded-lg">
                <p className="font-semibold text-blue-800">Google Sheets Instructions:</p>
                <ol className="list-decimal list-inside mt-1 space-y-1">
                  <li>Open your Google Sheet</li>
                  <li>Click File → Share → Publish to web</li>
                  <li>Select "CSV" format</li>
                  <li>Click "Publish" and copy the URL</li>
                  <li>Paste the URL above</li>
                </ol>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Leads Table Section */}
      <Card>
        <CardHeader>
          <div className="flex flex-col gap-4">
            <div className="flex items-center gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                <Input
                  type="text"
                  placeholder="Search leads by name, email, phone, country..."
                  className="pl-10"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && loadLeads(false)}
                />
              </div>
              <Button onClick={() => loadLeads(false)} variant="outline" disabled={refreshing}>
                {refreshing ? <RefreshCw className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}
              </Button>
            </div>
            
            <div className="flex gap-4">
              <div className="flex-1">
                <Label htmlFor="status-filter">Status</Label>
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger>
                    <SelectValue placeholder="All Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Status</SelectItem>
                    {statusOptions.map(option => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              
              <div className="flex-1">
                <Label htmlFor="source-filter">Entry Source</Label>
                <Select value={sourceFilter} onValueChange={setSourceFilter}>
                  <SelectTrigger>
                    <SelectValue placeholder="All Sources" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Sources</SelectItem>
                    {entrySourceOptions.map(option => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              
              <div className="flex items-end">
                <Button onClick={() => loadLeads(false)} variant="secondary">
                  <Filter className="h-4 w-4 mr-2" />
                  Apply Filters
                </Button>
              </div>
            </div>
          </div>
        </CardHeader>

        <CardContent>
          {loading ? (
            <div className="text-center py-8">Loading leads...</div>
          ) : leads.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              No leads found
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b">
                    <th className="text-left py-3 px-4 font-semibold">ID</th>
                    <th className="text-left py-3 px-4 font-semibold">Name</th>
                    <th className="text-left py-3 px-4 font-semibold">Contact</th>
                    <th className="text-left py-3 px-4 font-semibold">Country</th>
                    <th className="text-left py-3 px-4 font-semibold">Status</th>
                    <th className="text-left py-3 px-4 font-semibold">Source</th>
                    <th className="text-left py-3 px-4 font-semibold">Plan</th>
                    <th className="text-left py-3 px-4 font-semibold">Created</th>
                    <th className="text-left py-3 px-4 font-semibold">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {leads.map((lead, index) => (
                    <tr key={lead.id} className="border-b hover:bg-gray-50">
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-1 text-sm text-muted-foreground">
                          <Hash className="h-3 w-3" />
                          <span className="font-mono">{lead.id}</span>
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <div className="font-medium">{lead.name}</div>
                      </td>
                      <td className="py-3 px-4">
                        <div className="space-y-1 text-sm">
                          <div className="flex items-center gap-1">
                            <Mail className="h-3 w-3" />
                            <span className="text-blue-600">{lead.email}</span>
                          </div>
                          {lead.phone && (
                            <div className="flex items-center gap-1">
                              <Phone className="h-3 w-3" />
                              <span>{lead.phone}</span>
                            </div>
                          )}
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        {lead.country ? (
                          <div className="flex items-center gap-1 text-sm">
                            <Globe className="h-3 w-3" />
                            <span>{lead.country}</span>
                          </div>
                        ) : (
                          <span className="text-muted-foreground text-sm">-</span>
                        )}
                      </td>
                      <td className="py-3 px-4">
                        {getStatusBadge(lead.status)}
                      </td>
                      <td className="py-3 px-4">
                        {getSourceBadge(lead.entry_source)}
                      </td>
                      <td className="py-3 px-4">
                        {lead.selectedPlan ? (
                          <div className="flex items-center gap-1 text-sm">
                            <Package className="h-3 w-3" />
                            <span>{lead.selectedPlan}</span>
                          </div>
                        ) : (
                          <span className="text-muted-foreground text-sm">-</span>
                        )}
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-1 text-sm text-muted-foreground">
                          <Calendar className="h-3 w-3" />
                          <span>{new Date(lead.created_at).toLocaleDateString()}</span>
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex gap-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleViewLead(lead)}
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleEditLead(lead)}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setDeleteId(lead.id)}
                          >
                            <Trash2 className="h-4 w-4 text-red-500" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* View Lead Dialog */}
      <Dialog open={viewDialogOpen} onOpenChange={setViewDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Lead Details</DialogTitle>
          </DialogHeader>
          
          {selectedLead && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-sm font-semibold">ID</Label>
                  <p className="text-sm font-mono">{selectedLead.id}</p>
                </div>
                <div>
                  <Label className="text-sm font-semibold">Name</Label>
                  <p className="text-sm">{selectedLead.name}</p>
                </div>
                <div>
                  <Label className="text-sm font-semibold">Email</Label>
                  <p className="text-sm">{selectedLead.email}</p>
                </div>
                <div>
                  <Label className="text-sm font-semibold">Phone</Label>
                  <p className="text-sm">{selectedLead.phone || '-'}</p>
                </div>
                <div>
                  <Label className="text-sm font-semibold">Country</Label>
                  <p className="text-sm">{selectedLead.country || '-'}</p>
                </div>
                <div>
                  <Label className="text-sm font-semibold">Status</Label>
                  <div className="text-sm">{getStatusBadge(selectedLead.status)}</div>
                </div>
                <div>
                  <Label className="text-sm font-semibold">Entry Source</Label>
                  <div className="text-sm">{getSourceBadge(selectedLead.entry_source)}</div>
                </div>
                <div>
                  <Label className="text-sm font-semibold">Selected Plan</Label>
                  <p className="text-sm">{selectedLead.selectedPlan || '-'}</p>
                </div>
                <div>
                  <Label className="text-sm font-semibold">Source Page</Label>
                  <p className="text-sm">{selectedLead.sourcePage || '-'}</p>
                </div>
                <div className="col-span-2">
                  <Label className="text-sm font-semibold">Message</Label>
                  <p className="text-sm whitespace-pre-wrap border rounded-md p-3 bg-gray-50 min-h-[100px]">
                    {selectedLead.message || 'No message provided'}
                  </p>
                </div>
                {selectedLead.notes && (
                  <div className="col-span-2">
                    <Label className="text-sm font-semibold">Notes</Label>
                    <p className="text-sm whitespace-pre-wrap border rounded-md p-3 bg-gray-50">
                      {selectedLead.notes}
                    </p>
                  </div>
                )}
                <div>
                  <Label className="text-sm font-semibold">Created At</Label>
                  <p className="text-sm">{new Date(selectedLead.created_at).toLocaleString()}</p>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Edit Lead Dialog */}
      <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit Lead</DialogTitle>
          </DialogHeader>
          
          {editingLead && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="edit-name">Name</Label>
                  <Input
                    id="edit-name"
                    value={editingLead.name}
                    onChange={(e) => setEditingLead({...editingLead, name: e.target.value})}
                  />
                </div>
                <div>
                  <Label htmlFor="edit-email">Email</Label>
                  <Input
                    id="edit-email"
                    type="email"
                    value={editingLead.email}
                    onChange={(e) => setEditingLead({...editingLead, email: e.target.value})}
                  />
                </div>
                <div>
                  <Label htmlFor="edit-phone">Phone</Label>
                  <Input
                    id="edit-phone"
                    value={editingLead.phone || ''}
                    onChange={(e) => setEditingLead({...editingLead, phone: e.target.value})}
                  />
                </div>
                <div>
                  <Label htmlFor="edit-country">Country</Label>
                  <Input
                    id="edit-country"
                    value={editingLead.country || ''}
                    onChange={(e) => setEditingLead({...editingLead, country: e.target.value})}
                  />
                </div>
                <div>
                  <Label htmlFor="edit-status">Status</Label>
                  <Select value={editingLead.status} onValueChange={(value) => setEditingLead({...editingLead, status: value})}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {statusOptions.map(option => (
                        <SelectItem key={option.value} value={option.value}>
                          {option.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="edit-entry-source">Entry Source</Label>
                  <Select value={editingLead.entry_source} onValueChange={(value) => setEditingLead({...editingLead, entry_source: value})}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {entrySourceOptions.map(option => (
                        <SelectItem key={option.value} value={option.value}>
                          {option.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="edit-selected-plan">Selected Plan</Label>
                  <Input
                    id="edit-selected-plan"
                    value={editingLead.selectedPlan || ''}
                    onChange={(e) => setEditingLead({...editingLead, selectedPlan: e.target.value})}
                  />
                </div>
                <div>
                  <Label htmlFor="edit-source-page">Source Page</Label>
                  <Input
                    id="edit-source-page"
                    value={editingLead.sourcePage || ''}
                    onChange={(e) => setEditingLead({...editingLead, sourcePage: e.target.value})}
                  />
                </div>
                <div className="col-span-2">
                  <Label htmlFor="edit-message">Message</Label>
                  <Textarea
                    id="edit-message"
                    value={editingLead.message || ''}
                    onChange={(e) => setEditingLead({...editingLead, message: e.target.value})}
                    rows={3}
                  />
                </div>
                <div className="col-span-2">
                  <Label htmlFor="edit-notes">Notes</Label>
                  <Textarea
                    id="edit-notes"
                    value={editingLead.notes || ''}
                    onChange={(e) => setEditingLead({...editingLead, notes: e.target.value})}
                    rows={3}
                    placeholder="Add internal notes about this lead..."
                  />
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setEditDialogOpen(false)}>Cancel</Button>
                <Button onClick={handleSaveEdit}>Save Changes</Button>
              </DialogFooter>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Add Lead Dialog */}
      <Dialog open={addDialogOpen} onOpenChange={setAddDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Add Manual Lead</DialogTitle>
          </DialogHeader>
          
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="new-name">Name *</Label>
                <Input
                  id="new-name"
                  value={newLead.name}
                  onChange={(e) => setNewLead({...newLead, name: e.target.value})}
                />
              </div>
              <div>
                <Label htmlFor="new-email">Email *</Label>
                <Input
                  id="new-email"
                  type="email"
                  value={newLead.email}
                  onChange={(e) => setNewLead({...newLead, email: e.target.value})}
                />
              </div>
              <div>
                <Label htmlFor="new-phone">Phone</Label>
                <Input
                  id="new-phone"
                  value={newLead.phone}
                  onChange={(e) => setNewLead({...newLead, phone: e.target.value})}
                />
              </div>
              <div>
                <Label htmlFor="new-country">Country</Label>
                <Input
                  id="new-country"
                  value={newLead.country}
                  onChange={(e) => setNewLead({...newLead, country: e.target.value})}
                />
              </div>
              <div>
                <Label htmlFor="new-status">Status</Label>
                <Select value={newLead.status} onValueChange={(value) => setNewLead({...newLead, status: value})}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {statusOptions.map(option => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="new-entry-source">Entry Source</Label>
                <Select value={newLead.entry_source} onValueChange={(value) => setNewLead({...newLead, entry_source: value})}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {entrySourceOptions.map(option => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="new-selected-plan">Selected Plan</Label>
                <Input
                  id="new-selected-plan"
                  value={newLead.selectedPlan}
                  onChange={(e) => setNewLead({...newLead, selectedPlan: e.target.value})}
                />
              </div>
              <div>
                <Label htmlFor="new-source-page">Source Page</Label>
                <Input
                  id="new-source-page"
                  value={newLead.sourcePage}
                  onChange={(e) => setNewLead({...newLead, sourcePage: e.target.value})}
                />
              </div>
              <div className="col-span-2">
                <Label htmlFor="new-message">Message</Label>
                <Textarea
                  id="new-message"
                  value={newLead.message}
                  onChange={(e) => setNewLead({...newLead, message: e.target.value})}
                  rows={3}
                />
              </div>
              <div className="col-span-2">
                <Label htmlFor="new-notes">Notes</Label>
                <Textarea
                  id="new-notes"
                  value={newLead.notes}
                  onChange={(e) => setNewLead({...newLead, notes: e.target.value})}
                  rows={3}
                  placeholder="Add internal notes about this lead..."
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setAddDialogOpen(false)}>Cancel</Button>
              <Button onClick={handleSaveNew}>Create Lead</Button>
            </DialogFooter>
          </div>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={deleteId !== null} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Lead</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this lead? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteLead} className="bg-red-600 hover:bg-red-700">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};