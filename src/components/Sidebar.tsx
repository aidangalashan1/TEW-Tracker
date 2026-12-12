import React, { useState } from 'react'
import { useApp } from '../context/AppContext'
import homeIcon from '../assets/UI icons/home.png'
import settingsIcon from '../assets/UI icons/settings.png'
import closeIcon from '../assets/UI icons/close.png'
import calendarIcon from '../assets/UI icons/calendar.png'
import { fmtDateOrdinal } from '../lib/dates'

export function Sidebar() {
  const { currentPage, setCurrentPage, pages, addPage, removePage, reorderPages, gameInfo, db, disconnectFromDb } = useApp()
  const [showAddPage, setShowAddPage] = useState(false)
  const [pageName, setPageName] = useState('')
  const [dragIndex, setDragIndex] = useState<number | null>(null)
  const [dropIndex, setDropIndex] = useState<number | null>(null)
  const [showCloseConfirm, setShowCloseConfirm] = useState(false)
  const [showHomeConfirm, setShowHomeConfirm] = useState(false)

  const handleAddPage = () => {
    const name = pageName.trim()
    if (!name) return
    addPage(name)
    setPageName('')
    setShowAddPage(false)
  }

  return (
    <div className="sidebar">
      <div className="sidebar-logo">
        <img src={calendarIcon} alt="" className="sidebar-logo-icon" />
        <div>
          <div className="sidebar-logo-text">{gameInfo?.current_date ? fmtDateOrdinal(gameInfo.current_date) : '—'}</div>
        </div>
      </div>

      <nav className="sidebar-nav">
        <div className="nav-section-label">Pages</div>
        {pages.map((page, idx) => (
          <div
            key={page.id}
            className={`nav-item ${currentPage === page.id ? 'active' : ''} ${dragIndex === idx ? 'dragging' : ''} ${dropIndex === idx ? 'drop-target' : ''}`}
            onClick={() => setCurrentPage(page.id)}
            draggable
            onDragStart={e => {
              e.dataTransfer.effectAllowed = 'move'
              e.dataTransfer.setData('text/plain', page.id)
              setDragIndex(idx)
            }}
            onDragOver={e => {
              e.preventDefault()
              e.dataTransfer.dropEffect = 'move'
              setDropIndex(idx)
            }}
            onDragLeave={() => setDropIndex(null)}
            onDrop={e => {
              e.preventDefault()
              if (dragIndex !== null && dragIndex !== idx) {
                reorderPages(dragIndex, idx)
              }
              setDragIndex(null)
              setDropIndex(null)
            }}
            onDragEnd={() => {
              setDragIndex(null)
              setDropIndex(null)
            }}
          >
            <span className="nav-item-icon">📄</span>
            <span className="nav-item-label">{page.label}</span>
            {page.id !== 'entity-module-worker-list' && page.id !== 'booking' && (
              <button
                className="nav-item-remove"
                title="Remove page"
                onClick={e => {
                  e.stopPropagation()
                  removePage(page.id)
                }}
              >
                ✕
              </button>
            )}
          </div>
        ))}
        {import.meta.env.DEV && (
          <div className={`nav-item ${currentPage === 'ui-showcase' ? 'active' : ''}`}
            role="button" tabIndex={0} onClick={() => setCurrentPage('ui-showcase')}
            onKeyDown={event => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); setCurrentPage('ui-showcase') } }}>
            <span className="nav-item-icon">◇</span>
            <span className="nav-item-label">UI Component Library</span>
          </div>
        )}
        <div className="nav-item nav-item-add" onClick={() => setShowAddPage(true)}>
          <span className="nav-item-icon">+</span>
          Add Page
        </div>
      </nav>

      {showAddPage && (
        <div className="modal-overlay" onClick={() => setShowAddPage(false)}>
          <div className="modal sidebar-dialog sidebar-dialog--add" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <span className="modal-title">Add Page</span>
              <button className="modal-close" onClick={() => setShowAddPage(false)}>✕</button>
            </div>
            <div className="modal-body sidebar-dialog__body sidebar-dialog__body--stacked">
              <input
                className="input"
                placeholder="Page name"
                value={pageName}
                onChange={e => setPageName(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleAddPage()}
                autoFocus
              />
              <button className="btn primary" onClick={handleAddPage}>Create Page</button>
            </div>
          </div>
        </div>
      )}

      {showCloseConfirm && (
        <div className="modal-overlay" onClick={() => setShowCloseConfirm(false)}>
          <div className="modal sidebar-dialog sidebar-dialog--confirm" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <span className="modal-title">Quit TEW Tracker?</span>
            </div>
            <div className="modal-body sidebar-dialog__body sidebar-dialog__body--centered">
              <button className="btn primary" onClick={() => {
                const ea = (window as any).electronAPI
                if (ea?.quitApp) ea.quitApp()
                else window.close()
              }}>Yes</button>
              <button className="btn" onClick={() => setShowCloseConfirm(false)}>No</button>
            </div>
          </div>
        </div>
      )}

      {showHomeConfirm && (
        <div className="modal-overlay" onClick={() => setShowHomeConfirm(false)}>
          <div className="modal" onClick={e => e.stopPropagation()} style={{ maxWidth: 320, textAlign: 'center' }}>
            <div className="modal-header">
              <span className="modal-title">Return to Home?</span>
            </div>
            <div className="modal-body sidebar-dialog__body sidebar-dialog__body--centered sidebar-dialog__body--aligned sidebar-dialog__body--stacked">
              <p className="sidebar-dialog__message">This will disconnect the current save. You can load it again from Home.</p>
              <div className="sidebar-dialog__actions">
                <button className="btn primary" onClick={() => { setShowHomeConfirm(false); disconnectFromDb() }}>Yes</button>
                <button className="btn" onClick={() => setShowHomeConfirm(false)}>No</button>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="sidebar-actions">
        <button className="sidebar-action-btn" onClick={() => { if (db.connected) setShowHomeConfirm(true); else setCurrentPage('welcome') }}>
          <img src={homeIcon} alt="Home" className="sidebar-action-btn__icon" />
          <span>Home</span>
        </button>
        <button className="sidebar-action-btn" onClick={() => setCurrentPage('settings')}>
          <img src={settingsIcon} alt="Settings" className="sidebar-action-btn__icon" />
          <span>Settings</span>
        </button>
        <button className="sidebar-action-btn sidebar-action-close" onClick={() => setShowCloseConfirm(true)}>
          <img src={closeIcon} alt="Close" className="sidebar-action-btn__icon" />
          <span>Close</span>
        </button>
      </div>

    </div>
  )
}
