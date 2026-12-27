import { useState, useEffect } from 'react';
import { Button } from '../../components/ui/Button';
import { Table, Thead, Tbody, Tr, Th, Td } from '../../components/ui/Table';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { getHods, getDepartments, deactivateHod, activateHod } from '../../services/admin.service';
import type { HODResponse, Department } from '../../types/api';
import { TableSkeleton } from '../../components/ui/Skeleton';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';
import { ErrorMessage } from '../../components/ui/ErrorMessage';
import { HodForm } from './HodForm';

export function HodList() {
  const [hods, setHods] = useState<HODResponse[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingHod, setEditingHod] = useState<HODResponse | null>(null);
  
  const [deactivateDialog, setDeactivateDialog] = useState<{ isOpen: boolean; id: number | null }>({ isOpen: false, id: null });
  const [isDeactivating, setIsDeactivating] = useState(false);

  const [activateDialog, setActivateDialog] = useState<{ isOpen: boolean; id: number | null }>({ isOpen: false, id: null });
  const [isActivating, setIsActivating] = useState(false);

  const [actionError, setActionError] = useState('');

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const [hodsData, deptsData] = await Promise.all([getHods(), getDepartments()]);
      setHods(hodsData);
      setDepartments(deptsData);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleEdit = (hod: HODResponse) => {
    setEditingHod(hod);
    setIsFormOpen(true);
  };

  const handleCreate = () => {
    setEditingHod(null);
    setIsFormOpen(true);
  };

  const handleFormClose = (didChange: boolean) => {
    setIsFormOpen(false);
    setEditingHod(null);
    if (didChange) fetchData();
  };

  const handleDeactivateConfirm = async () => {
    if (!deactivateDialog.id) return;
    setActionError('');
    setIsDeactivating(true);
    try {
      await deactivateHod(deactivateDialog.id);
      fetchData();
    } catch (err: any) {
      setActionError(err.detail || 'Failed to deactivate HOD.');
    } finally {
      setIsDeactivating(false);
      setDeactivateDialog({ isOpen: false, id: null });
    }
  };

  const handleActivateConfirm = async () => {
    if (!activateDialog.id) return;
    setActionError('');
    setIsActivating(true);
    try {
      await activateHod(activateDialog.id);
      fetchData();
    } catch (err: any) {
      setActionError(err.detail || 'Failed to reactivate HOD.');
    } finally {
      setIsActivating(false);
      setActivateDialog({ isOpen: false, id: null });
    }
  };

  const getDeptName = (deptId: number) => {
    const dept = departments.find((d) => d.id === deptId);
    return dept ? dept.name : `ID: ${deptId}`;
  };

  if (isLoading) return <TableSkeleton rows={3} cols={5} />;

  return (
    <div>
      <div className="flex flex-wrap justify-between items-center gap-3 mb-6">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Heads of Department</h1>
        <Button onClick={handleCreate}>Add HOD</Button>
      </div>

      <div className="mb-4"><ErrorMessage message={actionError} /></div>

      <Table>
        <Thead>
          <Tr>
            <Th>Name</Th>
            <Th>Email</Th>
            <Th>Department</Th>
            <Th>Status</Th>
            <Th>Actions</Th>
          </Tr>
        </Thead>
        <Tbody>
          {hods.map((hod) => (
            <Tr key={hod.id}>
              <Td className="font-medium">{hod.name || '-'}</Td>
              <Td>{hod.email}</Td>
              <Td>{getDeptName(hod.department_id)}</Td>
              <Td><StatusBadge status={hod.is_active} /></Td>
              <Td>
                <div className="flex space-x-2">
                  <Button variant="ghost" size="sm" onClick={() => handleEdit(hod)}>
                    Edit
                  </Button>
                  {hod.is_active ? (
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      className="text-red-600 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300"
                      onClick={() => setDeactivateDialog({ isOpen: true, id: hod.id })}
                    >
                      Deactivate
                    </Button>
                  ) : (
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      className="text-emerald-600 hover:text-emerald-700 dark:text-emerald-400 dark:hover:text-emerald-300"
                      onClick={() => setActivateDialog({ isOpen: true, id: hod.id })}
                    >
                      Reactivate
                    </Button>
                  )}
                </div>
              </Td>
            </Tr>
          ))}
          {hods.length === 0 && (
            <Tr>
              <Td colSpan={5} className="text-center text-slate-500 dark:text-slate-400 py-8">No HODs found.</Td>
            </Tr>
          )}
        </Tbody>
      </Table>

      <HodForm
        isOpen={isFormOpen}
        onClose={handleFormClose}
        hod={editingHod}
        departments={departments}
      />

      <ConfirmDialog
        isOpen={deactivateDialog.isOpen}
        title="Deactivate HOD"
        message="Are you sure you want to deactivate this HOD? They will no longer be able to log in until reactivated."
        confirmLabel="Deactivate"
        isDestructive
        isLoading={isDeactivating}
        onCancel={() => setDeactivateDialog({ isOpen: false, id: null })}
        onConfirm={handleDeactivateConfirm}
      />

      <ConfirmDialog
        isOpen={activateDialog.isOpen}
        title="Reactivate HOD"
        message="Are you sure you want to reactivate this HOD? They will be able to log in again."
        confirmLabel="Reactivate"
        isLoading={isActivating}
        onCancel={() => setActivateDialog({ isOpen: false, id: null })}
        onConfirm={handleActivateConfirm}
      />
    </div>
  );
}
