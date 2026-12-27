import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../../components/ui/Card';
import { Table, Thead, Tbody, Tr, Th, Td } from '../../components/ui/Table';
import { PageSkeleton } from '../../components/ui/Skeleton';
import { ErrorMessage } from '../../components/ui/ErrorMessage';
import { Button } from '../../components/ui/Button';
import { analyticsService } from '../../services/analytics.service';
import { reportService } from '../../services/report.service';
import type { TeacherAnalyticsResponse } from '../../types/api';
import { BarChart3, Users, CheckCircle2, XCircle, CalendarDays, Filter, Download, FileText, Printer } from 'lucide-react';

export function TeacherAnalytics() {
  const [analytics, setAnalytics] = useState<TeacherAnalyticsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [isExporting, setIsExporting] = useState(false);

  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');

  const loadData = async () => {
    setLoading(true);
    try {
      const data = await analyticsService.getTeacherAnalytics(
        fromDate || undefined,
        toDate || undefined
      );
      setAnalytics(data);
      setError('');
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to load teacher analytics';
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleFilter = (e: React.FormEvent) => {
    e.preventDefault();
    loadData();
  };

  const handleExportCsv = async () => {
    setIsExporting(true);
    try {
      await reportService.downloadTeacherCsv(fromDate || undefined, toDate || undefined);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to export CSV');
    } finally {
      setIsExporting(false);
    }
  };

  const handleExportPdf = async () => {
    setIsExporting(true);
    try {
      await reportService.downloadTeacherPdf(fromDate || undefined, toDate || undefined);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to export PDF');
    } finally {
      setIsExporting(false);
    }
  };

  if (loading && !analytics) return <PageSkeleton />;

  return (
    <div className="space-y-6">
      <div className="flex flex-col xl:flex-row justify-between items-start xl:items-end gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <BarChart3 className="w-7 h-7 text-blue-600 dark:text-blue-400 shrink-0" aria-hidden="true" />
            <span>Class Analytics</span>
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Attendance statistics for your classes
          </p>
        </div>

        <div className="w-full xl:w-auto flex flex-col sm:flex-row sm:items-end gap-3 hide-on-print">
          <form
            onSubmit={handleFilter}
            className="flex flex-wrap items-end gap-2 bg-white dark:bg-slate-900 p-3 rounded-xl border border-slate-200 dark:border-slate-800 shadow-surface-card"
          >
            <div className="flex-1 sm:flex-none min-w-[130px]">
              <label htmlFor="teacher-from-date" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                From Date
              </label>
              <input
                id="teacher-from-date"
                type="date"
                value={fromDate}
                onChange={(e) => setFromDate(e.target.value)}
                className="w-full h-9 text-sm font-data px-3 py-1.5 border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950/70 text-slate-900 dark:text-white rounded-lg"
              />
            </div>
            <div className="flex-1 sm:flex-none min-w-[130px]">
              <label htmlFor="teacher-to-date" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                To Date
              </label>
              <input
                id="teacher-to-date"
                type="date"
                value={toDate}
                onChange={(e) => setToDate(e.target.value)}
                className="w-full h-9 text-sm font-data px-3 py-1.5 border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950/70 text-slate-900 dark:text-white rounded-lg"
              />
            </div>
            <Button type="submit" size="sm" className="h-9" isLoading={loading}>
              <Filter className="w-4 h-4 mr-1.5" aria-hidden="true" /> Filter
            </Button>
          </form>

          <div className="flex flex-wrap items-center gap-2">
            <Button variant="outline" size="sm" onClick={handleExportCsv} disabled={isExporting || loading || !analytics}>
              <FileText className="w-4 h-4 mr-1.5" aria-hidden="true" /> CSV
            </Button>
            <Button variant="outline" size="sm" onClick={handleExportPdf} disabled={isExporting || loading || !analytics}>
              <Download className="w-4 h-4 mr-1.5" aria-hidden="true" /> PDF
            </Button>
            <Button variant="secondary" size="sm" onClick={() => window.print()} disabled={loading || !analytics}>
              <Printer className="w-4 h-4 mr-1.5" aria-hidden="true" /> Print
            </Button>
          </div>
        </div>
      </div>

      <ErrorMessage message={error} />

      {analytics && (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            <Card>
              <CardContent className="p-5 flex items-center gap-3.5">
                <div className="p-2.5 bg-blue-50 dark:bg-blue-950/60 rounded-lg shrink-0">
                  <CalendarDays className="w-5 h-5 text-blue-600 dark:text-blue-400" aria-hidden="true" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-slate-900 dark:text-white font-data">{analytics.total_sessions}</p>
                  <p className="text-xs text-slate-600 dark:text-slate-400 font-medium">Sessions</p>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-5 flex items-center gap-3.5">
                <div className="p-2.5 bg-slate-100 dark:bg-slate-800 rounded-lg shrink-0">
                  <Users className="w-5 h-5 text-slate-700 dark:text-slate-300" aria-hidden="true" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-slate-900 dark:text-white font-data">{analytics.total_records}</p>
                  <p className="text-xs text-slate-600 dark:text-slate-400 font-medium">Total Records</p>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-5 flex items-center gap-3.5">
                <div className="p-2.5 bg-emerald-50 dark:bg-emerald-950/60 rounded-lg shrink-0">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-emerald-700 dark:text-emerald-400 font-data">{analytics.present_count}</p>
                  <p className="text-xs text-emerald-700 dark:text-emerald-400 font-medium">Present</p>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-5 flex items-center gap-3.5">
                <div className="p-2.5 bg-red-50 dark:bg-red-950/60 rounded-lg shrink-0">
                  <XCircle className="w-5 h-5 text-red-600 dark:text-red-400" aria-hidden="true" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-red-700 dark:text-red-400 font-data">{analytics.absent_count}</p>
                  <p className="text-xs text-red-700 dark:text-red-400 font-medium">Absent</p>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-5 flex items-center gap-3.5">
                <div className="p-2.5 bg-blue-50 dark:bg-blue-950/60 rounded-lg shrink-0">
                  <BarChart3 className="w-5 h-5 text-blue-600 dark:text-blue-400" aria-hidden="true" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-blue-700 dark:text-blue-400 font-data">{analytics.attendance_percentage}%</p>
                  <p className="text-xs text-blue-700 dark:text-blue-400 font-medium">Overall Rate</p>
                </div>
              </CardContent>
            </Card>
          </div>

          <Card className="overflow-hidden">
            <CardHeader>
              <CardTitle>Student Attendance Summary</CardTitle>
              <CardDescription>Aggregated attendance per student across your sessions.</CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              <Table className="border-0 rounded-none shadow-none">
                <Thead>
                  <Tr>
                    <Th>USN</Th>
                    <Th>Name</Th>
                    <Th>Classes</Th>
                    <Th>Present</Th>
                    <Th>Absent</Th>
                    <Th>Percentage</Th>
                  </Tr>
                </Thead>
                <Tbody>
                  {analytics.student_stats.length > 0 ? (
                    analytics.student_stats.map((student) => (
                      <Tr key={student.student_id}>
                        <Td className="font-data font-medium text-slate-900 dark:text-white">{student.usn}</Td>
                        <Td>{student.name}</Td>
                        <Td className="font-data">{student.total_classes}</Td>
                        <Td className="font-data text-emerald-700 dark:text-emerald-400 font-medium">{student.present_count}</Td>
                        <Td className="font-data text-red-700 dark:text-red-400 font-medium">{student.absent_count}</Td>
                        <Td>
                          <span className={`font-data font-semibold ${student.attendance_percentage < 75 ? 'text-red-700 dark:text-red-400' : 'text-slate-900 dark:text-slate-100'}`}>
                            {student.attendance_percentage}%
                          </span>
                        </Td>
                      </Tr>
                    ))
                  ) : (
                    <Tr>
                      <Td colSpan={6} className="text-center py-8 text-slate-600 dark:text-slate-400">
                        No student attendance data found for this period.
                      </Td>
                    </Tr>
                  )}
                </Tbody>
              </Table>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}
