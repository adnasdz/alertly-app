import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import AppHeader from './components/AppHeader.jsx'
import { Button } from './components/ui/Button.jsx'
import AboutPage from './features/about/AboutPage.jsx'
import AlertsHistory from './features/alerts/AlertsHistory.jsx'
import { prepareAlertSound, stopAlertSound } from './features/alerts/alertSound.js'
import { useProximityAlerts } from './features/alerts/useProximityAlerts.js'
import EducationPage from './features/education/EducationPage.jsx'
import GuidedDemo from './features/guide/GuidedDemo.jsx'
import JourneyCheckIn from './features/map/JourneyCheckIn.jsx'
import PrivacyPage from './features/privacy/PrivacyPage.jsx'
import ResourcesPage from './features/resources/ResourcesPage.jsx'
import SettingsPage from './features/settings/SettingsPage.jsx'
import { ALERT_RADIUS_OPTIONS } from './features/settings/usePreferences.js'
import { SilentSupportPage } from './features/silent-support/SilentSupportPage.jsx'
import { trackEvent } from './analytics.js'
import { PAGES } from './useAppNavigation.js'

const MapPage = lazy(() => import('./features/map/MapPage.jsx'))
const mobileLayout = window.matchMedia('(width <= 768px)')

export default function AuthenticatedApp({
  session, preferences, contact, guide, navigation, logoutDialog, onSignOut,
  onAccountDeleted, chatActive, setChatActive, discreet, onHide, showPrototype, onOpenPrototype,
}) {
  const { currentUser, profiles, profilesLoading, profileError, loadProfiles } = session
  const [emergencyContact, saveEmergencyContact] = contact
  const { guideStep, completeGuideStep, closeGuide, replayGuide } = guide
  const {
    activePage, navigate, mapTool, hasOpenedMap, demo, openSosLines, sosFocusRequest,
    supportView, setSupportView,
  } = navigation
  const { isPlaying } = demo
  const {
    theme, changeTheme, textSize, changeTextSize, alertRadius, changeAlertRadius,
    alertsEnabled, changeAlertsEnabled, soundEnabled, changeSoundEnabled,
  } = preferences
  const [selectedProfileId, setSelectedProfileId] = useState(null)
  const checkInDialog = useRef(null)
  const safetyTrigger = useRef(null)
  const [mapLegend, setMapLegend] = useState(null)
  const [mobile, setMobile] = useState(mobileLayout.matches)

  useEffect(() => {
    function updateLayout() {
      setMobile(mobileLayout.matches)
    }
    mobileLayout.addEventListener('change', updateLayout)
    return () => mobileLayout.removeEventListener('change', updateLayout)
  }, [])

  function resetDemo() {
    stopAlertSound()
    demo.resetRoute()
  }

  const { visibleProfiles, currentProximity, alertHistory, clearAlerts } = useProximityAlerts({
    profiles,
    position: demo.demoPosition,
    demoStep: demo.demoStep,
    isPlaying,
    alertRadius,
    alertsEnabled,
    audible: soundEnabled && !discreet && activePage === 'Map',
  })

  const selectedProfile = visibleProfiles.find(
    ({ profile }) => profile.id === selectedProfileId,
  )?.profile

  function selectProfile(profileId, source = 'map') {
    setSelectedProfileId(profileId)
    if (!profileId) return
    trackEvent('profile_view', { profile_id: profileId, source })
    completeGuideStep('alert')
  }

  function selectAlertRadius(event) {
    changeAlertRadius(Number(event.target.value))
    completeGuideStep('radius')
  }

  function viewAlert(alert) {
    trackEvent('alert_view', { profile_id: alert.id, alert_id: alert.eventId })
    selectProfile(alert.id, 'alert')
    navigate('Map')
  }

  return (
    <div className="alertly-page" data-theme={theme} data-text-size={textSize}>
      <AppHeader
        pages={PAGES}
        user={currentUser}
        mobile={mobile}
        activePage={activePage}
        onNavigate={navigate}
        onSignOut={onSignOut}
        safetyTrigger={safetyTrigger}
        emergencyContact={emergencyContact}
        onOpenSosLines={openSosLines}
      />

      {logoutDialog}

      {guideStep !== null && !showPrototype && (
        <GuidedDemo
          step={guideStep}
          page={activePage}
          mobile={mobile}
          alertRadius={alertRadius}
          hasAlerts={alertHistory.length > 0}
          routeFinished={demo.isDemoFinished}
          onNavigate={navigate}
          onKeepRadius={() => completeGuideStep('radius')}
          onClose={closeGuide}
        />
      )}

      {chatActive && activePage !== 'Silent Support' && (
        <Button className="chat-return" icon="message" onClick={() => {
          navigate('Silent Support')
          setSupportView('human')
        }}>
          Return to your open chat
        </Button>
      )}

      {profileError && (
        <p className="profile-load-error" role="alert">
          {profileError}
        </p>
      )}

      {activePage === 'Map' && profilesLoading && (
        <p role="status">Loading profiles...</p>
      )}

      {activePage === 'Map' && !profilesLoading && !profileError && profiles.length === 0 && (
        <p role="status">
          No profiles are currently available.
        </p>
      )}

      {activePage === 'About' && (
        <AboutPage onNavigate={(page, tool) => {
          navigate(page, tool)
          window.scrollTo({ top: 0, behavior: 'instant' })
        }} />
      )}

      <JourneyCheckIn
        key={currentUser.id}
        dialog={checkInDialog}
        discreet={discreet}
        legend={activePage === 'Map' ? mapLegend : null}
        onHelp={() => safetyTrigger.current.open()}
      />
      {hasOpenedMap && (
        <div hidden={activePage !== 'Map'}>
          <Suspense fallback={<p role="status">Loading map...</p>}>
            <MapPage
              initialTool={mapTool}
              onCheckIn={() => checkInDialog.current.showModal()}
              legendRef={setMapLegend}
              mobile={mobile}
              isVisible={activePage === 'Map'}
              theme={theme}
              alertRadius={alertRadius}
              radiusOptions={ALERT_RADIUS_OPTIONS}
              onRadiusChange={selectAlertRadius}
              demo={demo}
              onToggleDemo={() => {
                if (isPlaying) stopAlertSound()
                else {
                  if (soundEnabled) prepareAlertSound()
                  completeGuideStep('start')
                }
                demo.toggleDemo()
              }}
              onResetDemo={resetDemo}
              currentProximity={currentProximity}
              alertsEnabled={alertsEnabled}
              profilesStatus={profilesLoading ? 'loading' : profileError ? 'error' : 'ready'}
              onRetryProfiles={loadProfiles}
              visibleProfiles={visibleProfiles}
              profiles={profiles}
              selectedProfile={selectedProfile}
              setSelectedProfileId={selectProfile}
            />
          </Suspense>
        </div>
      )}

      {activePage === 'Alerts' && (
        <AlertsHistory
          alerts={alertHistory}
          onViewAlert={viewAlert}
          alertsEnabled={alertsEnabled}
          onNavigate={navigate}
          onClearHistory={clearAlerts}
        />
      )}

      <div hidden={activePage !== 'Resources'}>
        <ResourcesPage sosFocusRequest={sosFocusRequest} visible={activePage === 'Resources'} />
      </div>

      {activePage === 'Education' && (
        <EducationPage userId={currentUser.id} onOpenResources={() => navigate('Resources')} />
      )}

      <div hidden={activePage !== 'Silent Support'}>
        <SilentSupportPage
          view={supportView}
          onViewChange={setSupportView}
          visible={activePage === 'Silent Support' && !discreet}
          onHide={onHide}
          onOpenSosLines={openSosLines}
          onChatActiveChange={setChatActive}
          discreet={discreet}
        />
      </div>

      {activePage === 'Privacy' && <PrivacyPage />}

      <div hidden={activePage !== 'Settings'}>
        <SettingsPage
          key={currentUser.id}
          visible={activePage === 'Settings' && !showPrototype && !discreet}
          textSize={textSize}
          onTextSizeChange={changeTextSize}
          contact={emergencyContact}
          onContactChange={saveEmergencyContact}
          alertRadius={alertRadius}
          radiusOptions={ALERT_RADIUS_OPTIONS}
          onRadiusChange={selectAlertRadius}
          alertsEnabled={alertsEnabled}
          onAlertsEnabledChange={changeAlertsEnabled}
          soundEnabled={soundEnabled}
          onSoundEnabledChange={changeSoundEnabled}
          theme={theme}
          onThemeChange={changeTheme}
          onOpenPrototype={onOpenPrototype}
          onOpenPrivacy={() => {
            navigate('Privacy')
            window.scrollTo({ top: 0, behavior: 'instant' })
          }}
          onAccountDeleted={onAccountDeleted}
          onReplayGuide={() => {
            replayGuide()
            navigate('Map')
          }}
        />
      </div>
    </div>
  )
}
