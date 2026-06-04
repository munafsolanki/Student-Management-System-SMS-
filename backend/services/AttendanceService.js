const StudentAttendance = require('../models/StudentAttendance');
const Enrollment = require('../models/Enrollment');

/**
 * AttendanceManager Class (OOP Concept)
 * Handles aggregation, summary calculation, and sorting of attendance records.
 */
class AttendanceManager {
    constructor(courseId) {
        this.courseId = courseId;
    }

    /**
     * Fetch all records for the course in a given date range
     */
    async fetchRecordsByRange(startDate, endDate) {
        return await StudentAttendance.find({
            course: this.courseId,
            date: { $gte: new Date(startDate), $lte: new Date(endDate) }
        }).populate('student', 'name email');
    }

    /**
     * Generate a summary report for all students in the course
     */
    async generateSummary(startDate, endDate) {
        const records = await this.fetchRecordsByRange(startDate, endDate);
        const enrollments = await Enrollment.find({ course: this.courseId }).populate('student', 'name email');

        // Initialize summary map with all enrolled students
        const summaryMap = {};
        enrollments.forEach(e => {
            if (e.student) {
                summaryMap[e.student._id] = {
                    studentId: e.student._id,
                    name: e.student.name,
                    email: e.student.email,
                    present: 0,
                    absent: 0,
                    late: 0,
                    totalSessions: 0,
                    attendancePercentage: 0
                };
            }
        });

        // Tally records
        records.forEach(record => {
            const sId = record.student._id.toString();
            if (summaryMap[sId]) {
                summaryMap[sId].totalSessions += 1;
                if (record.status === 'Present') summaryMap[sId].present += 1;
                else if (record.status === 'Absent') summaryMap[sId].absent += 1;
                else if (record.status === 'Late') summaryMap[sId].late += 1;
            }
        });

        // Calculate percentages
        const results = Object.values(summaryMap).map(s => {
            const attendanceWeight = s.present + (s.late * 0.5);
            s.attendancePercentage = s.totalSessions > 0 
                ? Math.round((attendanceWeight / s.totalSessions) * 100) 
                : 0;
            return s;
        });

        return results;
    }

    /**
     * Convert JSON summary to CSV string
     */
    static convertToCSV(data) {
        if (!data || data.length === 0) return '';
        
        const header = ['Student Name', 'Email', 'Present', 'Absent', 'Late', 'Total Sessions', 'Attendance Percentage (%)'];
        const rows = data.map(s => [
            s.name,
            s.email,
            s.present,
            s.absent,
            s.late,
            s.totalSessions,
            s.attendancePercentage
        ]);

        return [header.join(','), ...rows.map(r => r.join(','))].join('\n');
    }

    /**
     * Sorting Logic (Sorting Requirement)
     */
    static sort(data, sortBy = 'name', order = 'asc') {
        return data.sort((a, b) => {
            let valA = a[sortBy];
            let valB = b[sortBy];

            if (typeof valA === 'string') {
                valA = valA.toLowerCase();
                valB = valB.toLowerCase();
            }

            if (order === 'asc') {
                return valA > valB ? 1 : -1;
            } else {
                return valA < valB ? 1 : -1;
            }
        });
    }
}

module.exports = AttendanceManager;
