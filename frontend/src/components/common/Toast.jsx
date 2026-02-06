import useUiStore from '../../store/uiStore'

const typeClass = {
  info: 'alert-info',
  success: 'alert-success',
  warning: 'alert-warning',
  error: 'alert-error',
}

export default function Toast() {
  const { toast, hideToast } = useUiStore()

  if (!toast) return null

  return (
    <div className="toast toast-top toast-center z-50">
      <div className={`alert ${typeClass[toast.type] || 'alert-info'} shadow-lg`}>
        <span>{toast.message}</span>
        <button className="btn btn-ghost btn-xs" onClick={hideToast}>X</button>
      </div>
    </div>
  )
}
