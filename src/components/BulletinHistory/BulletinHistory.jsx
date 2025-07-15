import React, { useState, useEffect } from 'react'
import { 
  Card, 
  Button,
  DataTable,
  TableHead,
  TableRowHead,
  TableCellHead,
  TableBody,
  TableRow,
  TableCell,
  InputField,
  SingleSelect,
  Modal,
  ModalTitle,
  ModalContent,
  ModalActions,
  CircularLoader,
  NoticeBox
} from '@dhis2/ui'
import { useDataQuery } from '@dhis2/app-runtime'
import { 
  Download, 
  Eye, 
  Trash2, 
  Search, 
  Calendar, 
  FileText,
  Filter,
  RefreshCw
} from 'lucide-react'
import ExportService from '../services/ExportService'
import DHIS2Service from '../services/DHIS2Service'

const BulletinHistory = () => {
  const [bulletins, setBulletins] = useState([])
  const [filteredBulletins, setFilteredBulletins] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [filterPeriod, setFilterPeriod] = useState('all')
  const [selectedBulletin, setSelectedBulletin] = useState(null)
  const [previewModal, setPreviewModal] = useState(false)
  const [deleteModal, setDeleteModal] = useState(false)
  const [deletingId, setDeletingId] = useState(null)

  const dhis2Service = new DHIS2Service()
  const exportService = new ExportService()

  // Charger l'historique des bulletins
  const loadBulletins = async () => {
    setLoading(true)
    try {
      // Récupérer toutes les clés du dataStore pour les bulletins
      const keys = await dhis2Service.getDataStoreKeys('bulletinPEV')
      const historyKeys = keys.filter(key => key.startsWith('history_'))
      
      // Récupérer les données de chaque bulletin
      const bulletinPromises = historyKeys.map(async (key) => {
        try {
          const bulletin = await dhis2Service.getDataStoreValue('bulletinPEV', key)
          return { ...bulletin, key }
        } catch (error) {
          console.warn(`Erreur chargement bulletin ${key}:`, error)
          return null
        }
      })

      const bulletinData = await Promise.all(bulletinPromises)
      const validBulletins = bulletinData.filter(b => b !== null)
      
      // Trier par date de génération (plus récent en premier)
      validBulletins.sort((a, b) => new Date(b.generatedAt) - new Date(a.generatedAt))
      
      setBulletins(validBulletins)
      setFilteredBulletins(validBulletins)
    } catch (error) {
      console.error('Erreur chargement historique:', error)
      setBulletins([])
      setFilteredBulletins([])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadBulletins()
  }, [])

  // Filtrage et recherche
  useEffect(() => {
    let filtered = bulletins

    // Filtre par terme de recherche
    if (searchTerm) {
      filtered = filtered.filter(bulletin => 
        bulletin.period.toLowerCase().includes(searchTerm.toLowerCase()) ||
        bulletin.diseases?.some(d => d.disease.toLowerCase().includes(searchTerm.toLowerCase()))
      )
    }

    // Filtre par période
    if (filterPeriod !== 'all') {
      const now = new Date()
      filtered = filtered.filter(bulletin => {
        const bulletinDate = new Date(bulletin.generatedAt)
        switch (filterPeriod) {
          case 'week':
            return (now - bulletinDate) <= 7 * 24 * 60 * 60 * 1000
          case 'month':
            return (now - bulletinDate) <= 30 * 24 * 60 * 60 * 1000
          case 'quarter':
            return (now - bulletinDate) <= 90 * 24 * 60 * 60 * 1000
          default:
            return true
        }
      })
    }

    setFilteredBulletins(filtered)
  }, [bulletins, searchTerm, filterPeriod])

  const formatPeriod = (period) => {
    const [year, week] = period.split('W')
    return `Semaine ${week}, ${year}`
  }

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('fr-FR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const getTotalCases = (diseases) => {
    return diseases?.reduce((total, disease) => total + disease.newCases, 0) || 0
  }

  const getDiseasesList = (diseases) => {
    const diseaseLabels = {
      polio: 'Polio',
      measles: 'Rougeole',
      yellowFever: 'F. Jaune',
      nnt: 'TNN'
    }
    return diseases?.map(d => diseaseLabels[d.disease] || d.disease).join(', ') || 'N/A'
  }

  const handlePreview = (bulletin) => {
    setSelectedBulletin(bulletin)
    setPreviewModal(true)
  }

  const handleDownload = async (bulletin, format) => {
    try {
      switch (format) {
        case 'pdf':
          await exportService.exportToPDF(bulletin)
          break
        case 'word':
          await exportService.exportToWord(bulletin)
          break
        case 'powerpoint':
          await exportService.exportToPowerPoint(bulletin)
          break
      }
    } catch (error) {
      console.error(`Erreur export ${format}:`, error)
    }
  }

  const handleDelete = async () => {
    if (!deletingId) return

    try {
      await dhis2Service.deleteDataStoreValue('bulletinPEV', deletingId)
      setBulletins(prev => prev.filter(b => b.key !== deletingId))
      setDeleteModal(false)
      setDeletingId(null)
    } catch (error) {
      console.error('Erreur suppression:', error)
    }
  }

  const confirmDelete = (bulletin) => {
    setDeletingId(bulletin.key)
    setDeleteModal(true)
  }

  const periodOptions = [
    { value: 'all', label: 'Toutes les périodes' },
    { value: 'week', label: 'Cette semaine' },
    { value: 'month', label: 'Ce mois' },
    { value: 'quarter', label: 'Ce trimestre' }
  ]

  if (loading) {
    return (
      <div className="flex justify-center items-center p-12">
        <CircularLoader />
        <span className="ml-3">Chargement de l'historique...</span>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-900">
          Historique des Bulletins PEV
        </h1>
        <Button 
          secondary 
          onClick={loadBulletins}
          icon={<RefreshCw size={16} />}
        >
          Actualiser
        </Button>
      </div>

      {/* Filtres et recherche */}
      <Card className="p-4">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1">
            <InputField
              label="Rechercher"
              value={searchTerm}
              onChange={({ value }) => setSearchTerm(value)}
              placeholder="Rechercher par période ou maladie..."
              icon={<Search size={16} />}
            />
          </div>
          <div className="w-full md:w-64">
            <SingleSelect
              label="Filtrer par période"
              selected={filterPeriod}
              onChange={({ selected }) => setFilterPeriod(selected)}
              options={periodOptions}
            />
          </div>
        </div>
      </Card>

      {/* Statistiques rapides */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
          <h3 className="font-medium text-blue-900">Total bulletins</h3>
          <p className="text-2xl font-bold text-blue-600">{bulletins.length}</p>
        </div>
        <div className="bg-green-50 p-4 rounded-lg border border-green-200">
          <h3 className="font-medium text-green-900">Ce mois</h3>
          <p className="text-2xl font-bold text-green-600">
            {bulletins.filter(b => {
              const bulletinDate = new Date(b.generatedAt)
              const now = new Date()
              return bulletinDate.getMonth() === now.getMonth() && 
                     bulletinDate.getFullYear() === now.getFullYear()
            }).length}
          </p>
        </div>
        <div className="bg-orange-50 p-4 rounded-lg border border-orange-200">
          <h3 className="font-medium text-orange-900">Dernier bulletin</h3>
          <p className="text-lg font-bold text-orange-600">
            {bulletins.length > 0 ? formatPeriod(bulletins[0].period) : 'Aucun'}
          </p>
        </div>
        <div className="bg-purple-50 p-4 rounded-lg border border-purple-200">
          <h3 className="font-medium text-purple-900">Résultats filtrés</h3>
          <p className="text-2xl font-bold text-purple-600">{filteredBulletins.length}</p>
        </div>
      </div>

      {/* Tableau des bulletins */}
      {filteredBulletins.length > 0 ? (
        <Card>
          <DataTable>
            <TableHead>
              <TableRowHead>
                <TableCellHead>Période</TableCellHead>
                <TableCellHead>Date de génération</TableCellHead>
                <TableCellHead>Maladies</TableCellHead>
                <TableCellHead>Nouveaux cas</TableCellHead>
                <TableCellHead>Statut</TableCellHead>
                <TableCellHead>Actions</TableCellHead>
              </TableRowHead>
            </TableHead>
            <TableBody>
              {filteredBulletins.map((bulletin, index) => (
                <TableRow key={bulletin.key}>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Calendar size={16} className="text-gray-500" />
                      <span className="font-medium">{formatPeriod(bulletin.period)}</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <span className="text-sm text-gray-600">
                      {formatDate(bulletin.generatedAt)}
                    </span>
                  </TableCell>
                  <TableCell>
                    <span className="text-sm">{getDiseasesList(bulletin.diseases)}</span>
                  </TableCell>
                  <TableCell>
                    <span className="font-bold text-blue-600">
                      {getTotalCases(bulletin.diseases)}
                    </span>
                  </TableCell>
                  <TableCell>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      getTotalCases(bulletin.diseases) > 50 ? 
                      'bg-red-100 text-red-800' :
                      getTotalCases(bulletin.diseases) > 20 ?
                      'bg-orange-100 text-orange-800' :
                      'bg-green-100 text-green-800'
                    }`}>
                      {getTotalCases(bulletin.diseases) > 50 ? 'Alerte élevée' :
                       getTotalCases(bulletin.diseases) > 20 ? 'Surveillance' : 'Normal'}
                    </span>
                  </TableCell>
                  <TableCell>
                    <div className="flex gap-2">
                      <Button
                        small
                        secondary
                        onClick={() => handlePreview(bulletin)}
                        icon={<Eye size={14} />}
                      >
                        Voir
                      </Button>
                      <div className="relative group">
                        <Button
                          small
                          secondary
                          icon={<Download size={14} />}
                        >
                          Export
                        </Button>
                        <div className="absolute top-full left-0 mt-1 bg-white border border-gray-200 rounded-lg shadow-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-10">
                          <div className="py-1">
                            <button
                              onClick={() => handleDownload(bulletin, 'pdf')}
                              className="block w-full text-left px-4 py-2 text-sm hover:bg-gray-50"
                            >
                              PDF
                            </button>
                            <button
                              onClick={() => handleDownload(bulletin, 'word')}
                              className="block w-full text-left px-4 py-2 text-sm hover:bg-gray-50"
                            >
                              Word
                            </button>
                            <button
                              onClick={() => handleDownload(bulletin, 'powerpoint')}
                              className="block w-full text-left px-4 py-2 text-sm hover:bg-gray-50"
                            >
                              PowerPoint
                            </button>
                          </div>
                        </div>
                      </div>
                      <Button
                        small
                        destructive
                        onClick={() => confirmDelete(bulletin)}
                        icon={<Trash2 size={14} />}
                      />
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </DataTable>
        </Card>
      ) : (
        <Card className="p-8">
          <div className="text-center">
            <FileText size={64} className="mx-auto text-gray-400 mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              Aucun bulletin trouvé
            </h3>
            <p className="text-gray-600">
              {searchTerm || filterPeriod !== 'all' ? 
                'Aucun bulletin ne correspond à vos critères de recherche.' :
                'Commencez par générer votre premier bulletin PEV.'
              }
            </p>
            {(searchTerm || filterPeriod !== 'all') && (
              <Button
                secondary
                onClick={() => {
                  setSearchTerm('')
                  setFilterPeriod('all')
                }}
                className="mt-4"
              >
                Effacer les filtres
              </Button>
            )}
          </div>
        </Card>
      )}

      {/* Modal d'aperçu */}
      {previewModal && selectedBulletin && (
        <Modal large onClose={() => setPreviewModal(false)}>
          <ModalTitle>
            Aperçu du bulletin - {formatPeriod(selectedBulletin.period)}
          </ModalTitle>
          <ModalContent>
            <div className="max-h-96 overflow-y-auto">
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <strong>Période:</strong> {formatPeriod(selectedBulletin.period)}
                  </div>
                  <div>
                    <strong>Généré le:</strong> {formatDate(selectedBulletin.generatedAt)}
                  </div>
                  <div>
                    <strong>Maladies surveillées:</strong> {getDiseasesList(selectedBulletin.diseases)}
                  </div>
                  <div>
                    <strong>Total nouveaux cas:</strong> {getTotalCases(selectedBulletin.diseases)}
                  </div>
                </div>
                
                {selectedBulletin.diseases?.map((disease, index) => (
                  <div key={disease.disease} className="border border-gray-200 p-4 rounded-lg">
                    <h4 className="font-medium mb-2">{disease.disease}</h4>
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>Nouveaux cas: <strong>{disease.newCases}</strong></div>
                      <div>Cas confirmés: <strong>{disease.confirmedCases}</strong></div>
                      <div>Cas suspects: <strong>{disease.suspectedCases}</strong></div>
                      <div>Total: <strong>{disease.totalCases}</strong></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </ModalContent>
          <ModalActions>
            <Button secondary onClick={() => setPreviewModal(false)}>
              Fermer
            </Button>
          </ModalActions>
        </Modal>
      )}

      {/* Modal de confirmation de suppression */}
      {deleteModal && (
        <Modal small onClose={() => setDeleteModal(false)}>
          <ModalTitle>Confirmer la suppression</ModalTitle>
          <ModalContent>
            <p>Êtes-vous sûr de vouloir supprimer ce bulletin? Cette action est irréversible.</p>
          </ModalContent>
          <ModalActions>
            <Button secondary onClick={() => setDeleteModal(false)}>
              Annuler
            </Button>
            <Button destructive onClick={handleDelete}>
              Supprimer
            </Button>
          </ModalActions>
        </Modal>
      )}
    </div>
  )
}

export default BulletinHistory