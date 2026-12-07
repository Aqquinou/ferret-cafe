export default function AdminModal({ title, onClose, children, wide = false }) {
  return (
    <div
      className="modal d-block"
      role="dialog"
      aria-modal="true"
      onClick={onClose}
      style={{ background: 'rgba(73, 56, 47, .45)', zIndex: 1050 }}
    >
      <div className={`modal-dialog ${wide ? 'modal-lg' : 'modal-md'} modal-dialog-centered modal-dialog-scrollable`} onClick={(e) => e.stopPropagation()}>
        <div className="modal-content modal-content-ferret">
          <div className="modal-header modal-header-ferret">
            <h5 className="modal-title">{title}</h5>
            <button type="button" className="btn-close" aria-label="Cerrar" onClick={onClose} />
          </div>
          {children}
        </div>
      </div>
    </div>
  )
}
