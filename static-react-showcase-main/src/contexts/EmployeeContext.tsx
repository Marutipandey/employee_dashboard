import React, { createContext, useContext, useState, useCallback, ReactNode } from 'react';
import { Employee, EmployeeFormData } from '@/types/employee';
import { initialEmployees } from '@/data/employees';

interface EmployeeContextType {
  employees: Employee[];
  addEmployee: (data: EmployeeFormData) => void;
  updateEmployee: (id: string, data: EmployeeFormData) => void;
  deleteEmployee: (id: string) => void;
  toggleEmployeeStatus: (id: string) => void;
  getEmployee: (id: string) => Employee | undefined;
}

const EmployeeContext = createContext<EmployeeContextType | undefined>(undefined);

export function EmployeeProvider({ children }: { children: ReactNode }) {
  const [employees, setEmployees] = useState<Employee[]>(initialEmployees);

  const generateId = () => {
    const maxId = employees.reduce((max, emp) => {
      const num = parseInt(emp.id.replace('EMP', ''));
      return num > max ? num : max;
    }, 0);
    return `EMP${String(maxId + 1).padStart(3, '0')}`;
  };

  const addEmployee = useCallback((data: EmployeeFormData) => {
    const newEmployee: Employee = {
      ...data,
      id: generateId(),
    };
    setEmployees((prev) => [...prev, newEmployee]);
  }, [employees]);

  const updateEmployee = useCallback((id: string, data: EmployeeFormData) => {
    setEmployees((prev) =>
      prev.map((emp) => (emp.id === id ? { ...emp, ...data } : emp))
    );
  }, []);

  const deleteEmployee = useCallback((id: string) => {
    setEmployees((prev) => prev.filter((emp) => emp.id !== id));
  }, []);

  const toggleEmployeeStatus = useCallback((id: string) => {
    setEmployees((prev) =>
      prev.map((emp) =>
        emp.id === id ? { ...emp, isActive: !emp.isActive } : emp
      )
    );
  }, []);

  const getEmployee = useCallback(
    (id: string) => employees.find((emp) => emp.id === id),
    [employees]
  );

  return (
    <EmployeeContext.Provider
      value={{
        employees,
        addEmployee,
        updateEmployee,
        deleteEmployee,
        toggleEmployeeStatus,
        getEmployee,
      }}
    >
      {children}
    </EmployeeContext.Provider>
  );
}

export function useEmployees() {
  const context = useContext(EmployeeContext);
  if (context === undefined) {
    throw new Error('useEmployees must be used within an EmployeeProvider');
  }
  return context;
}
