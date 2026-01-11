import { useState, useMemo } from 'react';
import { Plus, Printer, Users, UserCheck, UserX } from 'lucide-react';
import { useEmployees } from '@/contexts/EmployeeContext';
import { Employee, EmployeeFormData } from '@/types/employee';
import { DashboardHeader } from '@/components/DashboardHeader';
import { StatCard } from '@/components/StatCard';
import { SearchFilters } from '@/components/SearchFilters';
import { EmployeeTable } from '@/components/EmployeeTable';
import { EmployeeFormDialog } from '@/components/EmployeeFormDialog';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';

export default function Dashboard() {
  const { employees, addEmployee, updateEmployee, deleteEmployee, toggleEmployeeStatus } = useEmployees();
  const { toast } = useToast();

  const [searchQuery, setSearchQuery] = useState('');
  const [genderFilter, setGenderFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [formDialogOpen, setFormDialogOpen] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState<Employee | null>(null);

  // Stats
  const totalEmployees = employees.length;
  const activeEmployees = employees.filter((emp) => emp.isActive).length;
  const inactiveEmployees = employees.filter((emp) => !emp.isActive).length;

  // Filtered employees
  const filteredEmployees = useMemo(() => {
    return employees.filter((emp) => {
      const matchesSearch = emp.fullName.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesGender = genderFilter === 'all' || emp.gender === genderFilter;
      const matchesStatus =
        statusFilter === 'all' ||
        (statusFilter === 'active' && emp.isActive) ||
        (statusFilter === 'inactive' && !emp.isActive);

      return matchesSearch && matchesGender && matchesStatus;
    });
  }, [employees, searchQuery, genderFilter, statusFilter]);

  const hasActiveFilters = searchQuery !== '' || genderFilter !== 'all' || statusFilter !== 'all';

  const handleClearFilters = () => {
    setSearchQuery('');
    setGenderFilter('all');
    setStatusFilter('all');
  };

  const handleAddEmployee = () => {
    setEditingEmployee(null);
    setFormDialogOpen(true);
  };

  const handleEditEmployee = (employee: Employee) => {
    setEditingEmployee(employee);
    setFormDialogOpen(true);
  };

  const handleFormSubmit = (data: EmployeeFormData) => {
    if (editingEmployee) {
      updateEmployee(editingEmployee.id, data);
      toast({
        title: 'Employee updated',
        description: `${data.fullName}'s information has been updated.`,
      });
    } else {
      addEmployee(data);
      toast({
        title: 'Employee added',
        description: `${data.fullName} has been added to the team.`,
      });
    }
  };

  const handleDeleteEmployee = (id: string) => {
    const employee = employees.find((emp) => emp.id === id);
    deleteEmployee(id);
    toast({
      title: 'Employee deleted',
      description: `${employee?.fullName} has been removed.`,
      variant: 'destructive',
    });
  };

  const handleToggleStatus = (id: string) => {
    toggleEmployeeStatus(id);
    const employee = employees.find((emp) => emp.id === id);
    toast({
      title: 'Status updated',
      description: `${employee?.fullName} is now ${!employee?.isActive ? 'active' : 'inactive'}.`,
    });
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="min-h-screen bg-background">
      <DashboardHeader />

      <main className="container mx-auto px-4 py-8">
        {/* Stats Section */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <StatCard
            title="Total Employees"
            value={totalEmployees}
            icon={Users}
            variant="default"
          />
          <StatCard
            title="Active Employees"
            value={activeEmployees}
            icon={UserCheck}
            variant="success"
          />
          <StatCard
            title="Inactive Employees"
            value={inactiveEmployees}
            icon={UserX}
            variant="warning"
          />
        </div>

        {/* Actions Bar */}
        <div className="no-print flex flex-wrap items-center justify-between gap-4 mb-6">
          <h2 className="text-2xl font-bold text-foreground">Employee List</h2>
          <div className="flex items-center gap-3">
            <Button variant="secondary" onClick={handlePrint}>
              <Printer className="w-4 h-4 mr-2" />
              Print List
            </Button>
            <Button variant="gradient" onClick={handleAddEmployee}>
              <Plus className="w-4 h-4 mr-2" />
              Add Employee
            </Button>
          </div>
        </div>

        {/* Search and Filters */}
        <div className="mb-6">
          <SearchFilters
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            genderFilter={genderFilter}
            onGenderFilterChange={setGenderFilter}
            statusFilter={statusFilter}
            onStatusFilterChange={setStatusFilter}
            onClearFilters={handleClearFilters}
            hasActiveFilters={hasActiveFilters}
          />
        </div>

        {/* Employee Table */}
        <EmployeeTable
          employees={filteredEmployees}
          onEdit={handleEditEmployee}
          onDelete={handleDeleteEmployee}
          onToggleStatus={handleToggleStatus}
        />

        {/* Results count */}
        {hasActiveFilters && (
          <p className="no-print text-sm text-muted-foreground mt-4 text-center">
            Showing {filteredEmployees.length} of {totalEmployees} employees
          </p>
        )}
      </main>

      {/* Employee Form Dialog */}
      <EmployeeFormDialog
        open={formDialogOpen}
        onOpenChange={setFormDialogOpen}
        employee={editingEmployee}
        onSubmit={handleFormSubmit}
      />
    </div>
  );
}
