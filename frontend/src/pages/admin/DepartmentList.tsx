import { useState, useEffect } from 'react';
import { Button } from '../../components/ui/Button';
import { Table, Thead, Tbody, Tr, Th, Td } from '../../components/ui/Table';
import { getDepartments } from '../../services/admin.service';
import type { Department } from '../../types/api';
import { TableSkeleton } from '../../components/ui/Skeleton';
import { DepartmentForm } from './DepartmentForm';

export function DepartmentList() {
  const [departments, setDepartments] = useState<Department[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingDept, setEditingDept] = useState<Department | null>(null);

  const fetchDepartments = async () => {
    setIsLoading(true);
    try {
      const data = await getDepartments();
      setDepartments(data);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchDepartments();
  }, []);

  const handleEdit = (dept: Department) => {
    setEditingDept(dept);
    setIsFormOpen(true);
  };

  const handleCreate = () => {
    setEditingDept(null);
    setIsFormOpen(true);
  };

  const handleFormClose = (didChange: boolean) => {
    setIsFormOpen(false);
    setEditingDept(null);
    if (didChange) fetchDepartments();
  };

  if (isLoading) return <TableSkeleton rows={3} cols={4} />;

  return (
    <div>
      <div className="flex flex-wrap justify-between items-center gap-3 mb-6">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Departments</h1>
        <Button onClick={handleCreate}>Add Department</Button>
      </div>

      <Table>
        <Thead>
          <Tr>
            <Th>ID</Th>
            <Th>Name</Th>
            <Th>Code</Th>
            <Th>Actions</Th>
          </Tr>
        </Thead>
        <Tbody>
          {departments.map((dept) => (
            <Tr key={dept.id}>
              <Td className="font-data">{dept.id}</Td>
              <Td className="font-medium text-slate-900 dark:text-white">{dept.name}</Td>
              <Td className="font-data">{dept.code}</Td>
              <Td>
                <Button variant="ghost" size="sm" onClick={() => handleEdit(dept)}>
                  Edit
                </Button>
              </Td>
            </Tr>
          ))}
          {departments.length === 0 && (
            <Tr>
              <Td colSpan={4} className="text-center text-slate-500 dark:text-slate-400 py-8">No departments found.</Td>
            </Tr>
          )}
        </Tbody>
      </Table>

      <DepartmentForm
        isOpen={isFormOpen}
        onClose={handleFormClose}
        department={editingDept}
      />
    </div>
  );
}
