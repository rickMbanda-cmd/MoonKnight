
import api from './api';

class JobService {
  async getAllJobs(params = {}) {
    try {
      const queryString = new URLSearchParams(params).toString();
      const response = await api.get(`/jobs?${queryString}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Failed to fetch jobs' };
    }
  }

  async getJob(id) {
    try {
      const response = await api.get(`/jobs/${id}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Failed to fetch job' };
    }
  }

  async createJob(jobData) {
    try {
      const response = await api.post('/jobs', jobData);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Failed to create job' };
    }
  }

  async updateJob(id, jobData) {
    try {
      const response = await api.put(`/jobs/${id}`, jobData);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Failed to update job' };
    }
  }

  async getMyJobs(params = {}) {
    try {
      const queryString = new URLSearchParams(params).toString();
      const response = await api.get(`/jobs/employer/my-jobs?${queryString}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Failed to fetch jobs' };
    }
  }

  async cloneJob(id) {
    try {
      const response = await api.post(`/jobs/${id}/clone`);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Failed to clone job' };
    }
  }

  async applyToJob(id, applicationData) {
    try {
      const response = await api.post(`/jobs/${id}/apply`, applicationData);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Failed to apply to job' };
    }
  }

  async getJobApplications(id) {
    try {
      const response = await api.get(`/jobs/${id}/applications`);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Failed to fetch applications' };
    }
  }

  async updateApplicationStatus(jobId, applicationId, updateData) {
    try {
      const response = await api.put(`/jobs/${jobId}/applications/${applicationId}`, updateData);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Failed to update application status' };
    }
  }

  async updateScreeningQuestions(id, questions) {
    try {
      const response = await api.put(`/jobs/${id}/screening`, { questions });
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Failed to update screening questions' };
    }
  }
}

export default new JobService();
