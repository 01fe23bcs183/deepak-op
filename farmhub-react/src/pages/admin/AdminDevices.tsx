import React, { useState, useEffect } from 'react';
import { adminAPI } from '../../services/api';

interface Device {
  _id: string;
  deviceId: string;
  deviceName: string;
  deviceType: string;
  status: string;
  assignedTo?: {
    fullName: string;
    farmerId: string;
  };
  lastSeen?: string;
  createdAt: string;
}

const AdminDevices: React.FC = () => {
  const [devices, setDevices] = useState<Device[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    deviceId: '',
    deviceName: '',
    deviceType: 'ESP32',
  });
  const [saving, setSaving] = useState(false);

  const deviceTypes = ['ESP32', 'ESP8266', 'Arduino', 'Raspberry Pi', 'Other'];

  useEffect(() => {
    fetchDevices();
  }, []);

  const fetchDevices = async () => {
    try {
      setLoading(true);
      const response = await adminAPI.getDevices();
      setDevices(response.data.devices || []);
    } catch (error) {
      console.error('Error fetching devices:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSaving(true);
      await adminAPI.registerDevice(formData);
      setShowModal(false);
      setFormData({ deviceId: '', deviceName: '', deviceType: 'ESP32' });
      fetchDevices();
    } catch (error) {
      console.error('Error registering device:', error);
    } finally {
      setSaving(false);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'online':
        return 'bg-success';
      case 'offline':
        return 'bg-secondary';
      case 'assigned':
        return 'bg-info';
      default:
        return 'bg-warning';
    }
  };

  return (
    <div>
      {/* Page Header */}
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h4 className="fw-bold mb-1">Device Management</h4>
          <p className="text-muted mb-0">Register and manage IoT devices</p>
        </div>
        <button className="btn btn-success" onClick={() => setShowModal(true)}>
          <i className="fas fa-plus me-2"></i>Register Device
        </button>
      </div>

      {/* Devices Table */}
      <div className="card border-0 shadow-sm" style={{ borderRadius: '16px' }}>
        <div className="card-body p-0">
          {loading ? (
            <div className="d-flex justify-content-center align-items-center py-5">
              <div className="spinner-border text-success" role="status">
                <span className="visually-hidden">Loading...</span>
              </div>
            </div>
          ) : (
            <div className="table-responsive">
              <table className="table table-hover mb-0">
                <thead className="bg-light">
                  <tr>
                    <th className="border-0 px-4 py-3">Device</th>
                    <th className="border-0 py-3">Device ID</th>
                    <th className="border-0 py-3">Type</th>
                    <th className="border-0 py-3">Status</th>
                    <th className="border-0 py-3">Assigned To</th>
                    <th className="border-0 py-3">Last Seen</th>
                    <th className="border-0 py-3">Registered</th>
                  </tr>
                </thead>
                <tbody>
                  {devices.length > 0 ? (
                    devices.map((device) => (
                      <tr key={device._id}>
                        <td className="px-4 py-3">
                          <div className="d-flex align-items-center">
                            <div
                              className="d-flex align-items-center justify-content-center rounded-circle me-3"
                              style={{
                                width: '45px',
                                height: '45px',
                                backgroundColor: '#8b5cf620',
                                color: '#8b5cf6',
                              }}
                            >
                              <i className="fas fa-microchip"></i>
                            </div>
                            <span className="fw-semibold">{device.deviceName}</span>
                          </div>
                        </td>
                        <td className="py-3">
                          <code className="bg-light px-2 py-1 rounded">{device.deviceId}</code>
                        </td>
                        <td className="py-3">{device.deviceType}</td>
                        <td className="py-3">
                          <span className={`badge ${getStatusBadge(device.status)}`}>
                            {device.status}
                          </span>
                        </td>
                        <td className="py-3">
                          {device.assignedTo ? (
                            <span>
                              {device.assignedTo.fullName}
                              <br />
                              <small className="text-muted">{device.assignedTo.farmerId}</small>
                            </span>
                          ) : (
                            <span className="text-muted">Not assigned</span>
                          )}
                        </td>
                        <td className="py-3 text-muted">
                          {device.lastSeen
                            ? new Date(device.lastSeen).toLocaleString()
                            : 'Never'}
                        </td>
                        <td className="py-3 text-muted">
                          {new Date(device.createdAt).toLocaleDateString()}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={7} className="text-center py-5 text-muted">
                        <i className="fas fa-microchip fa-3x mb-3 d-block"></i>
                        No devices registered yet
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Register Device Modal */}
      {showModal && (
        <div className="modal show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content" style={{ borderRadius: '16px' }}>
              <div className="modal-header border-0">
                <h5 className="modal-title fw-bold">Register New Device</h5>
                <button
                  type="button"
                  className="btn-close"
                  onClick={() => setShowModal(false)}
                ></button>
              </div>
              <form onSubmit={handleSubmit}>
                <div className="modal-body">
                  <div className="mb-3">
                    <label className="form-label">Device ID</label>
                    <input
                      type="text"
                      className="form-control"
                      value={formData.deviceId}
                      onChange={(e) => setFormData({ ...formData, deviceId: e.target.value })}
                      required
                      placeholder="Enter unique device ID"
                    />
                  </div>
                  <div className="mb-3">
                    <label className="form-label">Device Name</label>
                    <input
                      type="text"
                      className="form-control"
                      value={formData.deviceName}
                      onChange={(e) => setFormData({ ...formData, deviceName: e.target.value })}
                      required
                      placeholder="Enter device name"
                    />
                  </div>
                  <div className="mb-3">
                    <label className="form-label">Device Type</label>
                    <select
                      className="form-select"
                      value={formData.deviceType}
                      onChange={(e) => setFormData({ ...formData, deviceType: e.target.value })}
                    >
                      {deviceTypes.map((type) => (
                        <option key={type} value={type}>{type}</option>
                      ))}
                    </select>
                  </div>
                </div>
                <div className="modal-footer border-0">
                  <button
                    type="button"
                    className="btn btn-outline-secondary"
                    onClick={() => setShowModal(false)}
                    disabled={saving}
                  >
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-success" disabled={saving}>
                    {saving ? (
                      <>
                        <span className="spinner-border spinner-border-sm me-2"></span>
                        Registering...
                      </>
                    ) : (
                      <>
                        <i className="fas fa-plus me-2"></i>Register Device
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDevices;
