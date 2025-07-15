class DHIS2Service {
  constructor(baseUrl = '', apiVersion = 38) {
    this.baseUrl = baseUrl || window.location.origin
    this.apiVersion = apiVersion
    this.apiUrl = `${this.baseUrl}/api`
  }

  async request(endpoint, options = {}) {
    const url = `${this.apiUrl}/${endpoint}`
    const config = {
      headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/json',
        ...options.headers
      },
      credentials: 'include',
      ...options
    }

    const response = await fetch(url, config)
    
    if (!response.ok) {
      throw new Error(`DHIS2 API Error: ${response.status} - ${response.statusText}`)
    }

    return response.json()
  }

  async get(endpoint, params = {}) {
    const url = new URL(`${this.apiUrl}/${endpoint}`)
    Object.keys(params).forEach(key => {
      if (params[key] !== undefined && params[key] !== null) {
        url.searchParams.append(key, params[key])
      }
    })

    return this.request(endpoint + '?' + url.searchParams.toString(), {
      method: 'GET'
    })
  }

  async post(endpoint, data) {
    return this.request(endpoint, {
      method: 'POST',
      body: JSON.stringify(data)
    })
  }

  async put(endpoint, data) {
    return this.request(endpoint, {
      method: 'PUT',
      body: JSON.stringify(data)
    })
  }

  async delete(endpoint) {
    return this.request(endpoint, {
      method: 'DELETE'
    })
  }

  // ===== MÉTHODES SPÉCIFIQUES PEV =====

  async getTrackedEntityInstances(programId, orgUnitId, startDate, endDate, additionalParams = {}) {
    const params = {
      program: programId,
      ou: orgUnitId,
      startDate,
      endDate,
      fields: 'trackedEntityInstance,enrollments[enrollment,events[*]]',
      paging: false,
      ...additionalParams
    }

    return this.get('trackedEntityInstances', params)
  }

  async getEvents(programId, orgUnitId, startDate, endDate) {
    return this.get('events', {
      program: programId,
      orgUnit: orgUnitId,
      startDate,
      endDate,
      paging: false,
      fields: '*'
    })
  }

  async getIndicators(indicatorIds = []) {
    const params = {
      fields: 'id,displayName,description,numerator,denominator,indicatorType[name]',
      paging: false
    }

    if (indicatorIds.length > 0) {
      params.filter = `id:in:[${indicatorIds.join(',')}]`
    }

    return this.get('indicators', params)
  }

  async getAnalyticsData(dimensions, filters = {}) {
    const params = {
      dimension: Array.isArray(dimensions) ? dimensions.join(',') : dimensions,
      displayProperty: 'NAME',
      outputIdScheme: 'NAME',
      ...filters
    }

    return this.get('analytics', params)
  }

  async getVisualizationData(visualizationId, pe = [], ou = []) {
    const params = {}
    if (pe.length > 0) params.pe = pe.join(';')
    if (ou.length > 0) params.ou = ou.join(';')

    return this.get(`visualizations/${visualizationId}/data`, params)
  }

  async getVisualizations(favoritesIds = []) {
    const params = {
      fields: 'id,displayName,type,columns,rows,filters,dataDimensionItems',
      paging: false
    }

    if (favoritesIds.length > 0) {
      params.filter = `id:in:[${favoritesIds.join(',')}]`
    }

    return this.get('visualizations', params)
  }

  async getOrganisationUnits(levels = [], additionalParams = {}) {
    const params = {
      fields: 'id,displayName,level,parent[id,displayName],coordinates',
      paging: false,
      ...additionalParams
    }

    if (levels.length > 0) {
      params.level = levels.join(',')
    }

    return this.get('organisationUnits', params)
  }

  async getPrograms(programType = 'WITH_REGISTRATION') {
    return this.get('programs', {
      fields: 'id,displayName,description,programType,trackedEntityType[displayName]',
      filter: `programType:eq:${programType}`,
      paging: false
    })
  }

  async getProgramStages(programId) {
    return this.get('programStages', {
      fields: 'id,displayName,program[id],programStageDataElements[dataElement[id,displayName,valueType]]',
      filter: `program.id:eq:${programId}`,
      paging: false
    })
  }

  async getDataElements(dataElementIds = []) {
    const params = {
      fields: 'id,displayName,valueType,optionSet[options[code,displayName]]',
      paging: false
    }

    if (dataElementIds.length > 0) {
      params.filter = `id:in:[${dataElementIds.join(',')}]`
    }

    return this.get('dataElements', params)
  }

  // ===== DATA STORE =====

  async getDataStoreKeys(namespace) {
    return this.get(`dataStore/${namespace}`)
  }

  async getDataStoreValue(namespace, key) {
    return this.get(`dataStore/${namespace}/${key}`)
  }

  async saveDataStoreValue(namespace, key, value) {
    try {
      // Tenter de mettre à jour d'abord
      return await this.put(`dataStore/${namespace}/${key}`, value)
    } catch (error) {
      // Si ça échoue, créer
      return await this.post(`dataStore/${namespace}/${key}`, value)
    }
  }

  async deleteDataStoreValue(namespace, key) {
    return this.delete(`dataStore/${namespace}/${key}`)
  }

  // ===== UTILITAIRES PEV =====

  async getPolioData(orgUnits, startDate, endDate) {
    const programId = 'POLIO_PROGRAM_ID' // À remplacer par l'ID réel
    
    try {
      const data = await this.getTrackedEntityInstances(
        programId, 
        orgUnits.join(','), 
        startDate, 
        endDate
      )
      
      return this.processPolioData(data.trackedEntityInstances || [])
    } catch (error) {
      console.error('Erreur récupération données polio:', error)
      return { cases: [], summary: { total: 0, confirmed: 0, pending: 0 } }
    }
  }

  async getMeaslesData(orgUnits, startDate, endDate) {
    const programId = 'MEASLES_PROGRAM_ID' // À remplacer par l'ID réel
    
    try {
      const data = await this.getTrackedEntityInstances(
        programId,
        orgUnits.join(','),
        startDate,
        endDate
      )
      
      return this.processMeaslesData(data.trackedEntityInstances || [])
    } catch (error) {
      console.error('Erreur récupération données rougeole:', error)
      return { cases: [], summary: { total: 0, confirmed: 0, suspected: 0 } }
    }
  }

  async getYellowFeverData(orgUnits, startDate, endDate) {
    const programId = 'YELLOW_FEVER_PROGRAM_ID' // À remplacer par l'ID réel
    
    try {
      const data = await this.getTrackedEntityInstances(
        programId,
        orgUnits.join(','),
        startDate,
        endDate
      )
      
      return this.processYellowFeverData(data.trackedEntityInstances || [])
    } catch (error) {
      console.error('Erreur récupération données fièvre jaune:', error)
      return { cases: [], summary: { total: 0, confirmed: 0, suspected: 0 } }
    }
  }

  async getTetanusData(orgUnits, startDate, endDate) {
    const programId = 'TETANUS_PROGRAM_ID' // À remplacer par l'ID réel
    
    try {
      const data = await this.getTrackedEntityInstances(
        programId,
        orgUnits.join(','),
        startDate,
        endDate
      )
      
      return this.processTetanusData(data.trackedEntityInstances || [])
    } catch (error) {
      console.error('Erreur récupération données tétanos:', error)
      return { cases: [], summary: { total: 0, neonatal: 0, maternal: 0 } }
    }
  }

  // ===== TRAITEMENT DES DONNÉES =====

  processPolioData(trackedEntityInstances) {
    const cases = trackedEntityInstances.map(tei => {
      const enrollment = tei.enrollments?.[0]
      const events = enrollment?.events || []
      
      return {
        id: tei.trackedEntityInstance,
        orgUnit: enrollment?.orgUnit,
        enrollmentDate: enrollment?.enrollmentDate,
        age: this.extractDataValue(events, 'AGE_DATA_ELEMENT'),
        onset: this.extractDataValue(events, 'ONSET_DATE_DATA_ELEMENT'),
        status: this.extractDataValue(events, 'CASE_STATUS_DATA_ELEMENT'),
        classification: this.extractDataValue(events, 'CLASSIFICATION_DATA_ELEMENT')
      }
    })

    const summary = {
      total: cases.length,
      confirmed: cases.filter(c => c.classification === 'CONFIRMED').length,
      pending: cases.filter(c => c.status === 'PENDING_INVESTIGATION').length
    }

    return { cases, summary }
  }

  processMeaslesData(trackedEntityInstances) {
    const cases = trackedEntityInstances.map(tei => {
      const enrollment = tei.enrollments?.[0]
      const events = enrollment?.events || []
      
      return {
        id: tei.trackedEntityInstance,
        orgUnit: enrollment?.orgUnit,
        enrollmentDate: enrollment?.enrollmentDate,
        age: this.extractDataValue(events, 'AGE_DATA_ELEMENT'),
        vaccinated: this.extractDataValue(events, 'VACCINATION_STATUS_DATA_ELEMENT'),
        rash: this.extractDataValue(events, 'RASH_DATE_DATA_ELEMENT'),
        classification: this.extractDataValue(events, 'CLASSIFICATION_DATA_ELEMENT')
      }
    })

    const summary = {
      total: cases.length,
      confirmed: cases.filter(c => c.classification === 'CONFIRMED').length,
      suspected: cases.filter(c => c.classification === 'SUSPECTED').length
    }

    return { cases, summary }
  }

  processYellowFeverData(trackedEntityInstances) {
    const cases = trackedEntityInstances.map(tei => {
      const enrollment = tei.enrollments?.[0]
      const events = enrollment?.events || []
      
      return {
        id: tei.trackedEntityInstance,
        orgUnit: enrollment?.orgUnit,
        enrollmentDate: enrollment?.enrollmentDate,
        age: this.extractDataValue(events, 'AGE_DATA_ELEMENT'),
        jaundice: this.extractDataValue(events, 'JAUNDICE_DATA_ELEMENT'),
        fever: this.extractDataValue(events, 'FEVER_DATE_DATA_ELEMENT'),
        classification: this.extractDataValue(events, 'CLASSIFICATION_DATA_ELEMENT')
      }
    })

    const summary = {
      total: cases.length,
      confirmed: cases.filter(c => c.classification === 'CONFIRMED').length,
      suspected: cases.filter(c => c.classification === 'SUSPECTED').length
    }

    return { cases, summary }
  }

  processTetanusData(trackedEntityInstances) {
    const cases = trackedEntityInstances.map(tei => {
      const enrollment = tei.enrollments?.[0]
      const events = enrollment?.events || []
      
      return {
        id: tei.trackedEntityInstance,
        orgUnit: enrollment?.orgUnit,
        enrollmentDate: enrollment?.enrollmentDate,
        type: this.extractDataValue(events, 'TETANUS_TYPE_DATA_ELEMENT'),
        motherVaccinated: this.extractDataValue(events, 'MOTHER_VAT_DATA_ELEMENT'),
        birthAttendant: this.extractDataValue(events, 'BIRTH_ATTENDANT_DATA_ELEMENT'),
        outcome: this.extractDataValue(events, 'OUTCOME_DATA_ELEMENT')
      }
    })

    const summary = {
      total: cases.length,
      neonatal: cases.filter(c => c.type === 'NEONATAL').length,
      maternal: cases.filter(c => c.type === 'MATERNAL').length
    }

    return { cases, summary }
  }

  extractDataValue(events, dataElementId) {
    for (const event of events) {
      const dataValue = event.dataValues?.find(dv => dv.dataElement === dataElementId)
      if (dataValue) {
        return dataValue.value
      }
    }
    return null
  }

  // ===== MÉTHODES UTILITAIRES =====

  formatPeriod(periodType, date) {
    const d = new Date(date)
    
    switch (periodType) {
      case 'weekly':
        const year = d.getFullYear()
        const week = this.getWeekNumber(d)
        return `${year}W${week}`
      case 'monthly':
        return `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}`
      case 'quarterly':
        const quarter = Math.floor(d.getMonth() / 3) + 1
        return `${d.getFullYear()}Q${quarter}`
      default:
        return date
    }
  }

  getWeekNumber(date) {
    const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()))
    const dayNum = d.getUTCDay() || 7
    d.setUTCDate(d.getUTCDate() + 4 - dayNum)
    const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1))
    return Math.ceil((((d - yearStart) / 86400000) + 1) / 7)
  }
}

export default DHIS2Service