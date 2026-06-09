import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import Badge from '../components/ui/Badge';
import Avatar from '../components/ui/Avatar';
import {
  ArrowLeft, Mail, Phone, Clock, AlertCircle,
  CheckCircle2, MessageSquare, Send, User,
  Shield, Calendar, MoreVertical, Edit2
} from 'lucide-react';
import { 
  fetchSupportTicketById, 
  selectCurrentTicket, 
  selectCurrentTicketLoading, 
  selectCurrentTicketError,
  sendAdminMessage,
  updateTicketStatus
} from '../redux/slices/supportSlice';
import { toast } from 'react-hot-toast';

export default function TicketDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [reply, setReply] = useState('');

  const ticket = useSelector(selectCurrentTicket);
  const loading = useSelector(selectCurrentTicketLoading);
  const error = useSelector(selectCurrentTicketError);

  useEffect(() => {
    if (id) {
      dispatch(fetchSupportTicketById(id));
    }
  }, [dispatch, id]);

  const handleSendMessage = () => {
    if (!ticket || ticket.status === 'resolved' || ticket.status === 'closed') return;
    if (reply.trim()) {
      dispatch(sendAdminMessage({ ticketId: ticket._id, message: reply }));
      setReply('');
    }
  };

  const handleUpdateStatus = async (newStatus) => {
    if (!ticket) return;
    try {
      await dispatch(updateTicketStatus({ ticketId: ticket._id, status: newStatus })).unwrap();
      if (newStatus === 'resolved') {
        toast.success('Ticket resolved successfully');
      } else {
        toast.success('Ticket status updated successfully');
      }
    } catch (err) {
      toast.error(typeof err === 'string' ? err : 'Failed to update ticket status');
    }
  };
  
  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 bg-white rounded-2xl border border-border mt-10">
        <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mb-4">
          <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
        </div>
        <h2 className="text-xl font-bold text-slate-800">Loading ticket...</h2>
        <p className="text-slate-500 mt-1">Please wait while we fetch the ticket details.</p>
      </div>
    );
  }

  if (error || !ticket) {
    return (
      <div className="flex flex-col items-center justify-center py-20 bg-white rounded-2xl border border-border mt-10">
        <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mb-4">
          <AlertCircle size={32} className="text-slate-400" />
        </div>
        <h2 className="text-xl font-bold text-slate-800">Ticket not found</h2>
        <p className="text-slate-500 mt-1">{error || 'The support ticket you\'re looking for doesn\'t exist.'}</p>
        <button onClick={() => navigate('/support')} className="mt-6 btn-secondary">
          <ArrowLeft size={14} /> Back to Support
        </button>
      </div>
    );
  }

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'High': return 'bg-rose-50 text-rose-600 border-rose-100';
      case 'Medium': return 'bg-amber-50 text-amber-600 border-amber-100';
      case 'Low': return 'bg-blue-50 text-blue-600 border-blue-100';
      default: return 'bg-slate-50 text-slate-600 border-slate-100';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'open': return <AlertCircle size={14} className="text-blue-500" />;
      case 'in-progress': return <Clock size={14} className="text-amber-500" />;
      case 'resolved': 
      case 'closed': return <CheckCircle2 size={14} className="text-emerald-500" />;
      default: return null;
    }
  };

  const getStatusDisplay = (status) => {
    switch (status) {
      case 'open': return 'Open';
      case 'in-progress': return 'In Progress';
      case 'resolved': return 'Resolved';
      case 'closed': return 'Closed';
      default: return status;
    }
  };

  const isChatClosed = ticket.status === 'resolved' || ticket.status === 'closed';

  return (
    <div className="bg-[#F8FAFC] pb-20 -m-4 lg:-m-6 px-4 lg:px-6">
      {/* Header Section */}
      <div className="bg-white border-b border-slate-200 px-6 py-4 rounded-lg shadow-sm mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 mt-6">
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate(`/support/${ticket.ticketType}`)}
            className="flex items-center h-9 w-9 border border-slate-200 rounded-md justify-center hover:bg-slate-50 transition-all text-slate-500 shadow-sm"
          >
            <ArrowLeft size={18} />
          </button>
          <div className="h-4 w-px bg-slate-200 mx-1 hidden sm:block" />
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-bold text-slate-900 leading-none">#{ticket._id?.slice(-6) || ticket.id}</h2>
              <span className={`px-2 py-0.5 rounded-md text-md font-bold uppercase tracking-wider border ${getPriorityColor(ticket.priority)}`}>
                {ticket.priority}
              </span>
            </div>
            <p className="text-md text-slate-500 mt-1.5 font-medium">{ticket.subject}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {/* <button className="flex-1 sm:flex-none px-4 py-2 border border-slate-200 hover:bg-slate-50 text-slate-600 rounded-md text-md font-bold transition-all flex items-center justify-center gap-2 shadow-sm">
            <Edit2 size={14} /> Edit
          </button> */}

          {
            (ticket.status === 'open' || ticket.status === 'in-progress') && (
              <button 
                onClick={() => handleUpdateStatus('resolved')}
                className="btn-page-action flex-1 sm:flex-none font-bold gap-2"
              >
                <CheckCircle2 size={14} /> Resolve
              </button>
            )
          }
          
        </div>
      </div>

      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Main Content Area (LHS) */}
          <div className="lg:col-span-8 space-y-6">
            {/* Ticket Description */}
            <div className="bg-white rounded-lg p-6 border border-slate-200 shadow-sm">
              <h3 className="text-md font-bold text-slate-900 uppercase tracking-wider mb-4 flex items-center gap-2">
                <Shield size={16} className="text-primary" /> Ticket Description
              </h3>
              <div className="text-slate-600 text-md leading-relaxed font-medium bg-slate-50/50 p-5 rounded-lg border border-slate-100">
                {ticket.description}
              </div>
            </div>

            {/* Conversation/Timeline */}
            <div className="bg-white rounded-lg p-6 border border-slate-200 shadow-sm">
              <h3 className="text-md font-bold text-slate-900 uppercase tracking-wider mb-6 flex items-center gap-2">
                <MessageSquare size={16} className="text-primary" /> Activity Log
              </h3>

              <div className="space-y-6">
                {ticket.messages?.map((msg, idx) => (
                  <div key={idx} className="flex gap-4">
                    <div className="shrink-0">
                      <div className="w-10 h-10 rounded-lg bg-primary text-white flex items-center justify-center text-md font-bold">
                        {msg.sender === 'admin' ? 'A' : msg.sender?.substring(0, 1) || 'U'}
                      </div>
                    </div>
                    <div className="flex-1">
                      <div className={`p-4 rounded-lg border transition-all ${msg.sender === 'admin'
                        ? 'bg-slate-50 text-slate-800 border-slate-200'
                        : 'bg-white text-slate-700 border-slate-100'
                        }`}>
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-md font-bold uppercase tracking-wider text-slate-900">
                            {msg.sender === 'admin' ? 'Admin Staff' : (ticket.userId?.name || 'User')} {msg.sender === 'admin' && <span className="text-primary">• Staff</span>}
                          </span>
                          <span className="text-md text-slate-400 font-semibold">
                            {new Date(msg.timestamp).toLocaleString()}
                          </span>
                        </div>
                        <p className="text-md leading-relaxed font-medium">
                          {msg.content}
                        </p>
                      </div>
                    </div>
                  </div>
                )) || <p className="text-slate-500 text-md">No messages yet</p>}
              </div>

              {/* Reply Box — hidden when ticket is resolved or closed */}
              {isChatClosed ? (
                <div className="mt-8 pt-8 border-t border-slate-100">
                  <div className="flex items-center gap-3 p-4 rounded-lg bg-emerald-50 border border-emerald-100 text-emerald-800">
                    <CheckCircle2 size={18} className="shrink-0" />
                    <p className="text-md font-medium">
                      This ticket is {getStatusDisplay(ticket.status).toLowerCase()}. Chat is closed — no further replies can be sent.
                    </p>
                  </div>
                </div>
              ) : (
                <div className="mt-8 pt-8 border-t border-slate-100 flex gap-4">
                  <div className="shrink-0">
                    <div className="w-10 h-10 rounded-lg bg-primary text-white flex items-center justify-center text-md font-bold">
                      A
                    </div>
                  </div>
                  <div className="flex-1 relative">
                    <textarea
                      value={reply}
                      onChange={(e) => setReply(e.target.value)}
                      placeholder="Type your response to the user..."
                      className="w-full min-h-[120px] p-4 rounded-lg border border-slate-200 focus:border-primary focus:ring-1 focus:ring-primary/20 transition-all text-md font-medium outline-none pr-12"
                    />
                    <button
                      onClick={handleSendMessage}
                      className="btn-page-action absolute bottom-3 right-3 p-2 active:scale-95 disabled:opacity-50"
                      disabled={!reply.trim()}
                    >
                      <Send size={18} />
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Sidebar Area (RHS) */}
          <div className="lg:col-span-4 space-y-6">
            {/* User Details */}
            <div className="bg-white rounded-lg border border-slate-200 shadow-sm overflow-hidden">
              <div className="px-6 py-4 border-b border-slate-100 bg-slate-50/50">
                <h3 className="text-md font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
                  <User size={16} className="text-primary" /> Requestor
                </h3>
              </div>

              <div className="p-6">
                <div className="flex items-center gap-4 mb-6">
                  <div className="h-16 w-16 rounded-lg bg-slate-100 border border-slate-200 flex items-center justify-center text-2xl font-bold text-slate-400">
                    {ticket.userId?.name?.substring(0, 1) || 'U'}
                  </div>
                  <div>
                    <h4 className="text-base font-bold text-slate-900 leading-none mb-1.5">{ticket.userId?.name || 'Unknown User'}</h4>
                    <span className="px-2 py-0.5 bg-primary/10 text-primary rounded-md text-md font-bold uppercase tracking-wider">
                      Premium Member
                    </span>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="p-3 bg-slate-50 rounded-lg border border-slate-100 group">
                    <p className="text-md font-semibold text-slate-500 mb-1">Email Address</p>
                    <p className="text-md font-bold text-slate-800 flex items-center gap-2 truncate">
                      <Mail size={12} className="text-primary" /> {ticket.userId?.email || 'N/A'}
                    </p>
                  </div>
                  <div className="p-3 bg-slate-50 rounded-lg border border-slate-100 group">
                    <p className="text-md font-semibold text-slate-500 mb-1">Phone Number</p>
                    <p className="text-md font-bold text-slate-800 flex items-center gap-2">
                      <Phone size={12} className="text-amber-500" /> {ticket.userId?.mobile || 'N/A'}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Ticket Metadata */}
            <div className="bg-white rounded-lg border border-slate-200 shadow-sm p-6">
              <h3 className="text-md font-bold text-slate-900 uppercase tracking-wider mb-6 flex items-center gap-2">
                <Clock size={16} className="text-primary" /> Ticket Metadata
              </h3>

              <div className="space-y-5">
                {[
                  { label: 'Date Submitted', value: new Date(ticket.createdAt).toLocaleDateString(), icon: Calendar },
                  { label: 'Current Status', value: getStatusDisplay(ticket.status), icon: () => getStatusIcon(ticket.status) },
                  { label: 'Category', value: ticket.category, icon: Shield },
                  { label: 'Avg Response', value: '2 hours', icon: Clock },
                ].map((item, idx) => (
                  <div key={idx} className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-slate-50 border border-slate-100 flex items-center justify-center text-slate-400">
                      {typeof item.icon === 'function' ? item.icon() : <item.icon size={16} />}
                    </div>
                    <div>
                      <p className="text-md font-semibold text-slate-500 mb-0.5">{item.label}</p>
                      <p className="text-md font-bold text-slate-900">{item.value}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
