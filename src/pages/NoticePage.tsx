import React, { useState } from 'react';
import { Hero } from '../components/Hero';
import { Panel } from '../components/Panel';
import './NoticePage.css';

interface Notice {
  id: number;
  title: string;
  content: string;
  type: '일반' | '긴급';
  status: '발송완료' | '예약중';
  target: string;
  time: string;
  image?: string;
}

export const NoticePage: React.FC = () => {
  const [notices, setNotices] = useState<Notice[]>([
    { id: 1, title: 'DAY 2 메인 스테이지 입장 지연 안내', content: '현재 입장 인원이 많아 대기가 발생하고 있습니다.', type: '긴급', status: '발송완료', target: '전체 사용자', time: '2026.05.14 14:20', image: 'https://images.unsplash.com/photo-1459749411177-042180ce673c?q=80&w=400' },
    { id: 2, title: 'F&B 구역 포인트 결제 점검 완료', content: '모든 부스에서 정상적으로 포인트 결제가 가능합니다.', type: '일반', status: '발송완료', target: '전체 사용자', time: '2026.05.14 11:00' },
    { id: 3, title: '내일 우천 안내 및 우산 준비', content: '내일 오후 비 소식이 있습니다. 우산을 지참해 주세요.', type: '일반', status: '예약중', target: '전체 사용자', time: '2026.05.15 09:00' },
  ]);

  const [formData, setFormData] = useState({
    id: 0,
    title: '',
    content: '',
    type: '일반' as Notice['type'],
    isScheduled: false,
    scheduledTime: '',
    image: '',
  });

  const [isEditing, setIsEditing] = useState(false);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = () => {
      setFormData(prev => ({ ...prev, image: reader.result as string }));
    };
    reader.readAsDataURL(file);
  };

  const resetForm = () => {
    setFormData({ id: 0, title: '', content: '', type: '일반', isScheduled: false, scheduledTime: '', image: '' });
    setIsEditing(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const status: Notice['status'] = formData.isScheduled ? '예약중' : '발송완료';
    const time = formData.isScheduled ? formData.scheduledTime : new Date().toLocaleString('ko-KR');

    if (isEditing) {
      setNotices(prev => prev.map(n => n.id === formData.id ? {
        ...n,
        title: formData.title,
        content: formData.content,
        type: formData.type,
        status,
        time,
        image: formData.image || undefined,
      } : n));
    } else {
      const newNotice: Notice = {
        id: Date.now(),
        title: formData.title,
        content: formData.content,
        type: formData.type,
        status,
        target: '전체 사용자',
        time,
        image: formData.image || undefined,
      };
      setNotices(prev => [newNotice, ...prev]);
    }
    resetForm();
  };

  const handleEdit = (notice: Notice) => {
    setFormData({
      id: notice.id,
      title: notice.title,
      content: notice.content,
      type: notice.type,
      isScheduled: notice.status === '예약중',
      scheduledTime: notice.time,
      image: notice.image || '',
    });
    setIsEditing(true);
  };

  const handleDelete = (id: number) => {
    if (window.confirm('정말 삭제하시겠습니까?')) {
      setNotices(prev => prev.filter(n => n.id !== id));
    }
  };

  return (
    <div className="page-content">
      <Hero
        badge="COMMUNICATION CONTROL"
        title="공지사항 및 푸시 알림 관리"
        description="애플리케이션 사용자에게 실시간 공지와 긴급 알림을 발송하고 예약 메시지를 관리합니다."
      />

      <div className="notice-page-container">
        <Panel title={isEditing ? '공지사항 수정' : '공지사항 작성'} subtitle="사용자에게 보낼 메시지 구성">
          <form className="notice-form" onSubmit={handleSubmit}>
            <div className="input-field">
              <label>공지 제목</label>
              <input
                value={formData.title}
                onChange={e => setFormData({ ...formData, title: e.target.value })}
                placeholder="간결하고 명확한 제목을 입력하세요"
                required
              />
            </div>
            <div className="input-field">
              <label>공지 내용</label>
              <textarea
                rows={5}
                value={formData.content}
                onChange={e => setFormData({ ...formData, content: e.target.value })}
                placeholder="푸시 알림으로 전달할 상세 내용을 입력하세요"
                required
              ></textarea>
            </div>

            <div className="input-field">
              <label>공지 이미지 (선택)</label>
              {!formData.image ? (
                <label className="image-upload-zone">
                  <input type="file" accept="image/*" style={{ display: 'none' }} onChange={handleImageUpload} />
                  <span style={{ fontSize: '24px' }}>＋</span>
                  <p style={{ margin: 0, fontSize: '13px', color: 'var(--muted)', fontWeight: 700 }}>이미지 파일을 업로드하세요</p>
                </label>
              ) : (
                <div className="image-preview-container">
                  <img src={formData.image} alt="preview" />
                  <button type="button" className="remove-img-btn" onClick={() => setFormData({ ...formData, image: '' })}>×</button>
                </div>
              )}
            </div>

            <div className="input-field">
              <label>발송 유형</label>
              <div style={{ display: 'flex', gap: '10px' }}>
                <button
                  type="button"
                  className="primary-btn"
                  style={{
                    flex: 1,
                    background: formData.type === '일반' ? 'var(--dark)' : '#f1f5f9',
                    color: formData.type === '일반' ? '#fff' : '#64748b',
                  }}
                  onClick={() => setFormData({ ...formData, type: '일반' })}
                >일반 공지</button>
                <button
                  type="button"
                  className="primary-btn"
                  style={{
                    flex: 1,
                    background: formData.type === '긴급' ? '#ef4444' : '#f1f5f9',
                    color: formData.type === '긴급' ? '#fff' : '#64748b',
                  }}
                  onClick={() => setFormData({ ...formData, type: '긴급' })}
                >긴급 알림</button>
              </div>
            </div>

            <label className="checkbox-group">
              <input
                type="checkbox"
                checked={formData.isScheduled}
                onChange={e => setFormData({ ...formData, isScheduled: e.target.checked })}
              />
              <div>
                <p style={{ margin: 0, fontWeight: 800, fontSize: '14px' }}>예약 발송 설정</p>
                <p style={{ margin: 0, fontSize: '12px', color: 'var(--muted)' }}>체크 해제 시 즉시 발송합니다.</p>
              </div>
            </label>

            {formData.isScheduled && (
              <div className="input-field">
                <label>예약 시간</label>
                <input
                  type="datetime-local"
                  value={formData.scheduledTime}
                  onChange={e => setFormData({ ...formData, scheduledTime: e.target.value })}
                  required
                />
              </div>
            )}

            <div className="form-actions">
              {isEditing && <button type="button" className="btn-cancel" onClick={resetForm}>취소</button>}
              <button type="submit" className="btn-submit">
                {isEditing ? '수정사항 저장' : (formData.isScheduled ? '공지 예약하기' : '지금 바로 발송')}
              </button>
            </div>
          </form>
        </Panel>

        <Panel title="발송 히스토리" subtitle="최근 발송된 공지 및 예약 대기 목록">
          <div className="notice-list">
            {notices.map(notice => (
              <div key={notice.id} className="notice-item">
                <div className="notice-item-with-img" style={{ flex: 1 }}>
                  {notice.image && <img src={notice.image} className="notice-thumb" alt="thumb" />}
                  <div className="notice-info">
                    <h4>
                      {notice.type === '긴급' && <span className="badge-emergency">긴급</span>}
                      {notice.title}
                    </h4>
                    <p style={{ margin: '4px 0', fontSize: '13px', color: '#475569' }}>
                      {notice.content.length > 60 ? `${notice.content.substring(0, 60)}...` : notice.content}
                    </p>
                    <div className="notice-meta">
                      {notice.time} · {notice.target}
                    </div>
                  </div>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '10px', marginLeft: '16px' }}>
                  <span className={`status-pill-sm ${notice.status === '발송완료' ? 'status-sent' : 'status-pending'}`}>
                    {notice.status}
                  </span>
                  <div className="item-actions">
                    <button className="icon-btn-sm" onClick={() => handleEdit(notice)}>수정</button>
                    <button className="icon-btn-sm" onClick={() => handleDelete(notice.id)}>삭제</button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </Panel>
      </div>
    </div>
  );
};
