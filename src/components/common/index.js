// src/components/common/index.js
// Composants communs réutilisables pour le module Bulletin PEV

import React, { useState, useEffect } from 'react'
import { Card, Button, CircularLoader } from '@dhis2/ui'
import { AlertTriangle, CheckCircle, Info, X, Download, Eye, TrendingUp, TrendingDown } from 'lucide-react'

// ===== COMPOSANT LOADING =====

/**
 * Composant de chargement avec message personnalisé
 */
export const LoadingSpinner = ({ message = 'Chargement...', size = 'medium' }) => {
  const sizeClasses = {
    small: 'p-4',
    medium: 'p-8',
    large: 'p-12'
  }

  return (
    <div className={`flex flex-col items-center justify-center ${sizeClasses[size]}`}>
      <CircularLoader />
      <p className="mt-3 text-gray-600">{message}</p>
    </div>
  )
}

// ===== COMPOSANT ERREUR =====

/**
 * Composant d'affichage d'erreur
 */
export const ErrorDisplay = ({ error, onRetry, className = '' }) => {
  return (
    <Card className={`p-6 ${className}`}>
      <div className="flex items-center gap-3 text-red-600 mb-4">
        <AlertTriangle size={24} />
        <h3 className="font-semibold">Une erreur est survenue</h3>
      </div>
      <p className="text-gray-700 mb-4">
        {typeof error === 'string' ? error : error?.message || 'Erreur inconnue'}
      </p>
      {onRetry && (
        <Button secondary onClick={onRetry}>
          Réessayer
        </Button>
      )}
    </Card>
  )
}

// ===== COMPOSANT VIDE =====

/**
 * Composant pour états vides
 */
export const EmptyState = ({ 
  icon: Icon, 
  title, 
  description, 
  action, 
  actionLabel,
  className = '' 
}) => {
  return (
    <Card className={`p-8 text-center ${className}`}>
      {Icon && (
        <Icon size={64} className="mx-auto text-gray-400 mb-4" />
      )}
      <h3 className="text-lg font-medium text-gray-900 mb-2">{title}</h3>
      {description && (
        <p className="text-gray-600 mb-4">{description}</p>
      )}
      {action && actionLabel && (
        <Button primary onClick={action}>
          {actionLabel}
        </Button>
      )}
    </Card>
  )
}

// ===== COMPOSANT NOTIFICATION =====

/**
 * Composant de notification/toast
 */
export const Notification = ({ 
  type = 'info', 
  title, 
  message, 
  onClose, 
  autoClose = true,
  duration = 5000 
}) => {
  const [visible, setVisible] = useState(true)

  useEffect(() => {
    if (autoClose && duration > 0) {
      const timer = setTimeout(() => {
        setVisible(false)
        onClose?.()
      }, duration)
      return () => clearTimeout(timer)
    }
  }, [autoClose, duration, onClose])

  if (!visible) return null

  const typeConfig = {
    success: {
      icon: CheckCircle,
      className: 'bg-green-50 border-green-200 text-green-800'
    },
    error: {
      icon: AlertTriangle,
      className: 'bg-red-50 border-red-200 text-red-800'
    },
    warning: {
      icon: AlertTriangle,
      className: 'bg-orange-50 border-orange-200 text-orange-800'
    },
    info: {
      icon: Info,
      className: 'bg-blue-50 border-blue-200 text-blue-800'
    }
  }

  const config = typeConfig[type] || typeConfig.info
  const Icon = config.icon

  return (
    <div className={`p-4 border rounded-lg ${config.className} relative`}>
      <div className="flex items-start gap-3">
        <Icon size={20} className="flex-shrink-0 mt-0.5" />
        <div className="flex-1">
          {title && <h4 className="font-medium mb-1">{title}</h4>}
          <p className="text-sm">{message}</p>
        </div>
        <button
          onClick={() => {
            setVisible(false)
            onClose?.()
          }}
          className="flex-shrink-0 hover:opacity-70"
        >
          <X size={16} />
        </button>
      </div>
    </div>
  )
}

// ===== COMPOSANT STATISTIQUE =====

/**
 * Composant pour afficher une statistique
 */
export const StatCard = ({ 
  title, 
  value, 
  change, 
  trend, 
  icon: Icon, 
  color = 'blue',
  className = '' 
}) => {
  const colorClasses = {
    blue: 'bg-blue-50 border-blue-200 text-blue-800',
    green: 'bg-green-50 border-green-200 text-green-800',
    orange: 'bg-orange-50 border-orange-200 text-orange-800',
    red: 'bg-red-50 border-red-200 text-red-800',
    purple: 'bg-purple-50 border-purple-200 text-purple-800'
  }

  const getTrendIcon = () => {
    if (trend === 'up') return <TrendingUp size={16} className="text-green-600" />
    if (trend === 'down') return <TrendingDown size={16} className="text-red-600" />
    return null
  }

  return (
    <Card className={`p-4 border ${colorClasses[color]} ${className}`}>
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <h3 className="font-medium text-sm mb-2">{title}</h3>
          <p className="text-2xl font-bold">{value}</p>
          {change && (
            <div className="flex items-center gap-1 mt-2">
              {getTrendIcon()}
              <span className="text-sm">{change}</span>
            </div>
          )}
        </div>
        {Icon && (
          <Icon size={24} className="opacity-60" />
        )}
      </div>
    </Card>
  )
}

// ===== COMPOSANT BADGE STATUS =====

/**
 * Badge de statut coloré
 */
export const StatusBadge = ({ status, size = 'medium', className = '' }) => {
  const statusConfig = {
    normal: { label: 'Normal', className: 'bg-green-100 text-green-800' },
    warning: { label: 'Attention', className: 'bg-orange-100 text-orange-800' },
    alert: { label: 'Alerte', className: 'bg-red-100 text-red-800' },
    info: { label: 'Info', className: 'bg-blue-100 text-blue-800' }
  }

  const sizeClasses = {
    small: 'px-2 py-1 text-xs',
    medium: 'px-2.5 py-0.5 text-sm',
    large: 'px-3 py-1 text-base'
  }

  const config = statusConfig[status] || statusConfig.info

  return (
    <span className={`
      inline-flex items-center font-medium rounded-full
      ${config.className}
      ${sizeClasses[size]}
      ${className}
    `}>
      {config.label}
    </span>
  )
}

// ===== COMPOSANT ACTION BUTTONS =====

/**
 * Groupe de boutons d'action standardisés
 */
export const ActionButtons = ({ 
  onView, 
  onDownload, 
  onEdit, 
  onDelete,
  viewLabel = 'Voir',
  downloadLabel = 'Télécharger',
  editLabel = 'Modifier',
  deleteLabel = 'Supprimer',
  size = 'small',
  disabled = false,
  className = ''
}) => {
  return (
    <div className={`flex gap-2 ${className}`}>
      {onView && (
        <Button
          small={size === 'small'}
          secondary
          onClick={onView}
          disabled={disabled}
          icon={<Eye size={14} />}
        >
          {viewLabel}
        </Button>
      )}
      {onDownload && (
        <Button
          small={size === 'small'}
          secondary
          onClick={onDownload}
          disabled={disabled}
          icon={<Download size={14} />}
        >
          {downloadLabel}
        </Button>
      )}
      {onEdit && (
        <Button
          small={size === 'small'}
          secondary
          onClick={onEdit}
          disabled={disabled}
        >
          {editLabel}
        </Button>
      )}
      {onDelete && (
        <Button
          small={size === 'small'}
          destructive
          onClick={onDelete}
          disabled={disabled}
        >
          {deleteLabel}
        </Button>
      )}
    </div>
  )
}

// ===== COMPOSANT PROGRESS BAR =====

/**
 * Barre de progression
 */
export const ProgressBar = ({ 
  value, 
  max = 100, 
  label, 
  color = 'blue',
  showPercentage = true,
  className = '' 
}) => {
  const percentage = Math.min((value / max) * 100, 100)
  
  const colorClasses = {
    blue: 'bg-blue-600',
    green: 'bg-green-600',
    orange: 'bg-orange-600',
    red: 'bg-red-600'
  }

  return (
    <div className={className}>
      {label && (
        <div className="flex justify-between items-center mb-2">
          <span className="text-sm font-medium text-gray-700">{label}</span>
          {showPercentage && (
            <span className="text-sm text-gray-600">{percentage.toFixed(1)}%</span>
          )}
        </div>
      )}
      <div className="w-full bg-gray-200 rounded-full h-2">
        <div 
          className={`h-2 rounded-full transition-all duration-300 ${colorClasses[color]}`}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  )
}

// ===== COMPOSANT TOOLTIP =====

/**
 * Tooltip simple
 */
export const Tooltip = ({ children, content, position = 'top' }) => {
  const [visible, setVisible] = useState(false)

  const positionClasses = {
    top: 'bottom-full left-1/2 transform -translate-x-1/2 mb-2',
    bottom: 'top-full left-1/2 transform -translate-x-1/2 mt-2',
    left: 'right-full top-1/2 transform -translate-y-1/2 mr-2',
    right: 'left-full top-1/2 transform -translate-y-1/2 ml-2'
  }

  return (
    <div 
      className="relative inline-block"
      onMouseEnter={() => setVisible(true)}
      onMouseLeave={() => setVisible(false)}
    >
      {children}
      {visible && (
        <div className={`
          absolute z-50 px-3 py-2 text-sm text-white bg-gray-900 rounded-lg shadow-lg
          ${positionClasses[position]}
        `}>
          {content}
          <div className="absolute w-2 h-2 bg-gray-900 transform rotate-45" />
        </div>
      )}
    </div>
  )
}

// ===== COMPOSANT CONFIRM DIALOG =====

/**
 * Dialog de confirmation simple
 */
export const ConfirmDialog = ({ 
  isOpen, 
  onClose, 
  onConfirm, 
  title = 'Confirmer l\'action',
  message = 'Êtes-vous sûr de vouloir continuer?',
  confirmLabel = 'Confirmer',
  cancelLabel = 'Annuler',
  type = 'warning' 
}) => {
  if (!isOpen) return null

  const typeClasses = {
    warning: 'text-orange-600',
    danger: 'text-red-600',
    info: 'text-blue-600'
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-md w-full p-6">
        <h3 className={`text-lg font-semibold mb-4 ${typeClasses[type]}`}>
          {title}
        </h3>
        <p className="text-gray-700 mb-6">{message}</p>
        <div className="flex gap-3 justify-end">
          <Button secondary onClick={onClose}>
            {cancelLabel}
          </Button>
          <Button 
            primary={type !== 'danger'}
            destructive={type === 'danger'}
            onClick={() => {
              onConfirm()
              onClose()
            }}
          >
            {confirmLabel}
          </Button>
        </div>
      </div>
    </div>
  )
}

// ===== COMPOSANT SEARCH BAR =====

/**
 * Barre de recherche avec icône
 */
export const SearchBar = ({ 
  value, 
  onChange, 
  placeholder = 'Rechercher...', 
  onClear,
  className = '' 
}) => {
  return (
    <div className={`relative ${className}`}>
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full pl-10 pr-10 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
      />
      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
        <svg className="h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
        </svg>
      </div>
      {value && onClear && (
        <button
          onClick={onClear}
          className="absolute inset-y-0 right-0 pr-3 flex items-center"
        >
          <X size={16} className="text-gray-400 hover:text-gray-600" />
        </button>
      )}
    </div>
  )
}

// ===== EXPORT DE TOUS LES COMPOSANTS =====

export default {
  LoadingSpinner,
  ErrorDisplay,
  EmptyState,
  Notification,
  StatCard,
  StatusBadge,
  ActionButtons,
  ProgressBar,
  Tooltip,
  ConfirmDialog,
  SearchBar
}