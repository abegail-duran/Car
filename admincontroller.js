/*
    MIT License
    
    Copyright (c) 2025 Christian I. Cabrera || XianFire Framework
    Mindoro State University - Philippines

    Permission is hereby granted, free of charge, to any person obtaining a copy
    of this software and associated documentation files (the "Software"), to deal
    in the Software without restriction, including without limitation the rights
    to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
    copies of the Software, and to permit persons to whom the Software is
    furnished to do so, subject to the following conditions:

    The above copyright notice and this permission notice shall be included in all
    copies or substantial portions of the Software.

    THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
    IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
    FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
    AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
    LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
    OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
    SOFTWARE.
    */
import { Admin } from "../models/Admin.js";
import { Student } from "../models/Student.js";




const adminController = {
    dashboard: async (req, res) => {
        try {
            const totalStudents = await Student.count();
            const totalScholarships = await Scholarship.count();
            const totalApplications = await Application.count();
            const pendingApplications = await Application.count({ 
                where: { status: 'Pending' } 
            });
            
            const recentApplications = await Application.findAll({
                include: [Student, Scholarship],
                order: [['applicationDate', 'DESC']],
                limit: 5
            });

            res.render("admin/dashboard", { 
                totalStudents, 
                totalScholarships, 
                totalApplications, 
                pendingApplications,
                recentApplications
            });
        } catch (error) {
            console.error('Admin dashboard error:', error);
            res.status(500).send('Server error');
        }
    },

    students: async (req, res) => {
        try {
            const students = await Student.findAll({
                order: [['fullname', 'ASC']]
            });
            res.render("admin/students", { students });
        } catch (error) {
            console.error('Students list error:', error);
            res.status(500).send('Server error');
        }
    },

    updateStudent: async (req, res) => {
        try {
            const { id } = req.params;
            const { scholarshipStatus, comments } = req.body;
            await Student.update({ scholarshipStatus, comments }, { 
                where: { id } 
            });
            res.redirect("/admin/students");
        } catch (error) {
            console.error('Update student status error:', error);
            res.status(500).send('Server error');
        }
    },

    applications: async (req, res) => {
        try {
            const applications = await Application.findAll({
                include: [Student, Scholarship],
                order: [['applicationDate', 'DESC']]
            });
            res.render("admin/applications", { applications });
        } catch (error) {
            console.error('Applications list error:', error);
            res.status(500).send('Server error');
        }
    },

    updateApplication: async (req, res) => {
        try {
            const { id } = req.params;
            const { status, adminComments, feedback } = req.body;
            await Application.update({ status, adminComments, feedback }, { 
                where: { id } 
            });
            res.redirect("/admin/applications");
        } catch (error) {
            console.error('Update application error:', error);
            res.status(500).send('Server error');
        }
    },

    reports: async (req, res) => {
        try {
            const applications = await Application.findAll({
                include: [Student, Scholarship],
                order: [['applicationDate', 'DESC']]
            });
            
            const students = await Student.findAll({
                order: [['fullname', 'ASC']]
            });
            
            const stats = {
                pending: await Application.count({ where: { status: 'Pending' } }),
                approved: await Application.count({ where: { status: 'Approved' } }),
                rejected: await Application.count({ where: { status: 'Rejected' } }),
                incomplete: await Application.count({ where: { status: 'Incomplete' } })
            };

            res.render("admin/reports", { applications, students, stats });
        } catch (error) {
            console.error('Reports error:', error);
            res.status(500).send('Server error');
        }
    },

    loginForm: (req, res) => {
        res.render("admin/login");
    },

    login: async (req, res) => {
        try {
            const { username, password } = req.body;
            const admin = await Admin.findOne({ where: { username } });
            
            if (admin && admin.password === password) {
                res.redirect("/admin/dashboard");
            } else {
                res.render("admin/login", { error: "Invalid credentials" });
            }
        } catch (error) {
            console.error('Login error:', error);
            res.status(500).send('Server error');
        }
    },

    logout: (req, res) => {
        res.redirect("/admin/login");
    }
};

export { adminController };