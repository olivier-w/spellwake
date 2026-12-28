import { registerRootComponent } from 'expo'
import { useEffect, useRef } from 'react'
import { AppState, StatusBar } from 'react-native'
import { WebView } from 'react-native-webview'
import {
  impactAsync,
  selectionAsync,
  notificationAsync,
  ImpactFeedbackStyle,
  NotificationFeedbackType,
} from 'expo-haptics'
import game from './game.json'

// Keep a stable origin for saved games. All content comes from the local bundle.
const source = { html: game.html, baseUrl: 'https://spellwake.invalid/' }

function onMessage({ nativeEvent }) {
  const cue = nativeEvent.data
  if (cue === 'tick') return selectionAsync().catch(ignoreUnavailable)
  if (cue === 'success')
    return notificationAsync(NotificationFeedbackType.Success).catch(ignoreUnavailable)
  if (Object.values(ImpactFeedbackStyle).includes(cue)) {
    impactAsync(cue).catch(ignoreUnavailable)
  }
}

// Gameplay must remain available when the device cannot play an effect.
function ignoreUnavailable() {}

function Spellwake() {
  const view = useRef(null)
  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) => {
      if (state !== 'active')
        view.current?.injectJavaScript("window.dispatchEvent(new Event('blur'));true;")
    })
    return () => subscription.remove()
  }, [])
  return (
    <>
      <StatusBar hidden />
      <WebView
        ref={view}
        source={source}
        originWhitelist={['*']}
        onShouldStartLoadWithRequest={({ url }) => url === source.baseUrl || url === 'about:blank'}
        onMessage={onMessage}
        scrollEnabled={false}
        bounces={false}
        contentInsetAdjustmentBehavior="never"
        automaticallyAdjustContentInsets={false}
        style={{ flex: 1, backgroundColor: '#101131' }}
      />
    </>
  )
}

registerRootComponent(Spellwake)
