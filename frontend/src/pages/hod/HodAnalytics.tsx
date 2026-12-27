import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../../components/ui/Card';
import { Table, Thead, Tbody, Tr, Th, Td } from '../../components/ui/Table';
import { PageSkeleton } from '../../components/ui/Skeleton';
import { ErrorMessage } from '../../components/ui/ErrorMessage';
import { Button } from '../../components/ui/Button';
import { analyticsService } from '../../services/analytics.service';
import { reportService } from '../../services/report.service';
import type { HodAnalyticsResponse } from '../../types/api';
import { BarChart3, Building2, CheckCircle2, XCircle, CalendarDays, Filter, Download, FileText, Printer } from 'lucide-react';

export function HodAnalytics() {
  const [analytics, setAnalytics] = useState<HodAnalyticsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [isExporting, setIsExporting] = useState(false);

  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');

  const loadData = async () => {
    setLoading(true);
    try {
      const data = await analyticsService.getHodAnalytics(
        fromDate || undefined,
        toDate || undefined
      );
      setAnalytics(data);
      setError('');
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to load department analytics';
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
      await reportService.downloadHodCsv(fromDate || undefined, toDate || undefined);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to export CSV');
    } finally {
      setIsExporting(false);
    }
  };

  const handleExportPdf = async () => {
    setIsExporting(true);
    try {
      await reportService.downloadHodPdf(fromDate || undefined, toDate || undefined);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to export PDF');
    } finally {
      setIsExporting(false);
    }
  };

  if (loading && !analytics) return <PageSkeleton />;

  const lowAttendanceStudents = analytics
    ? analytics.student_stats.filter((s) => s.attendance_percentage < 75 && s.total_classes > 0).slice(0, 10)
    : [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col xl:flex-row justify-between items-start xl:items-end gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Building2 className="w-7 h-7 text-blue-600 dark:text-blue-400 shrink-0" aria-hidden="true" />
            <span>Department Analytics</span>
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Attendance statistics for your department
          </p>
        </div>

        <div className="w-full xl:w-auto flex flex-col sm:flex-row sm:items-end gap-3 hide-on-print">
          <form
            onSubmit={handleFilter}
            className="flex flex-wrap items-end gap-2 bg-white dark:bg-slate-900 p-3 rounded-xl border border-slate-200 dark:border-slate-800 shadow-surface-card"
          >
            <div className="flex-1 sm:flex-none min-w-[130px]">
              <label htmlFor="hod-from-date" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                From Date
              </label>
              <input
                id="hod-from-date"
                type="date"
                value={fromDate}
                onChange={(e) => setFromDate(e.target.value)}
                className="w-full h-9 text-sm font-data px-3 py-1.5 border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950/70 text-slate-900 dark:text-white rounded-lg"
              />
            </div>
            <div className="flex-1 sm:flex-none min-w-[130px]">
              <label htmlFor="hod-to-date" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                To Date
              </label>
              <input
                id="hod-to-date"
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
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card>
              <CardContent className="p-5 flex items-center gap-3.5">
                <div className="p-2.5 bg-blue-50 dark:bg-blue-950/60 rounded-lg shrink-0">
                  <CalendarDays className="w-5 h-5 text-blue-600 dark:text-blue-400" aria-hidden="true" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-slate-900 dark:text-white font-data">{analytics.total_sessions}</p>
                  <p className="text-xs text-slate-600 dark:text-slate-400 font-medium">Department Sessions</p>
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
                  <p className="text-xs text-emerald-700 dark:text-emerald-400 font-medium">Total Present</p>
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
                  <p className="text-xs text-red-700 dark:text-red-400 font-medium">Total Absent</p>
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
                  <p className="text-xs text-blue-700 dark:text-blue-400 font-medium">Department Rate</p>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card className="overflow-hidden">
              <CardHeader>
                <CardTitle>Section Averages</CardTitle>
                <CardDescription>Average attendance by semester and section</CardDescription>
              </CardHeader>
              <CardContent className="p-0">
                <Table className="border-0 rounded-none shadow-none">
                  <Thead>
                    <Tr>
                      <Th>Semester</Th>
                      <Th>Section</Th>
                      <Th>Records</Th>
                      <Th>Avg Attendance</Th>
                    </Tr>
                  </Thead>
                  <Tbody>
                    {analytics.section_stats.length > 0 ? (
                      analytics.section_stats.map((sec) => (
                        <Tr key={`${sec.semester}-${sec.section}`}>
                          <Td className="font-data">Sem {sec.semester}</Td>
                          <Td>Sec {sec.section}</Td>
                          <Td className="font-data">{sec.total_classes}</Td>
                          <Td>
                            <span className={`font-data font-semibold ${sec.attendance_percentage < 75 ? 'text-red-700 dark:text-red-400' : 'text-slate-900 dark:text-slate-100'}`}>
                              {sec.attendance_percentage}%
                            </span>
                          </Td>
                        </Tr>
                      ))
                    ) : (
                      <Tr>
                        <Td colSpan={4} className="text-center py-6 text-slate-600 dark:text-slate-400">
                          No section data available.
                        </Td>
                      </Tr>
                    )}
                  </Tbody>
                </Table>
              </CardContent>
            </Card>

            <Card className="overflow-hidden">
              <CardHeader>
                <CardTitle>Students Below 75%</CardTitle>
                <CardDescription>Students requiring attendance review</CardDescription>
              </CardHeader>
              <CardContent className="p-0">
                <Table className="border-0 rounded-none shadow-none">
                  <Thead>
                    <Tr>
                      <Th>USN</Th>
                      <Th>Name</Th>
                      <Th>Percentage</Th>
                    </Tr>
                  </Thead>
                  <Tbody>
                    {lowAttendanceStudents.length > 0 ? (
                      lowAttendanceStudents.map((student) => (
                        <Tr key={student.student_id}>
                          <Td className="font-data text-xs font-medium text-slate-900 dark:text-slate-200">{student.usn}</Td>
                          <Td>{student.name}</Td>
                          <Td className="font-data text-red-700 dark:text-red-400 font-bold">{student.attendance_percentage}%</Td>
                        </Tr>
                      ))
                    ) : (
                      <Tr>
                        <Td colSpan={3} className="text-center py-6 text-emerald-700 dark:text-emerald-400 font-medium">
                          All students are at or above 75%.
                        </Td>
                      </Tr>
                    )}
                  </Tbody>
                </Table>
              </CardContent>
            </Card>
          </div>
        </>
      )}
    </div>
  );
}
