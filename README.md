# MediaSFU React Native Expo SDK

Build Expo meeting, webinar, broadcast, and chat experiences with
`mediasfu-reactnative-expo`. The package supports iOS, Android, and Expo
web and includes prebuilt rooms, UI overrides, and lower-level media operations.

`mediasfu-reactnative-expo` is an Expo and React Native WebRTC SDK for video
conferencing, video calls, webinars, interactive live streaming, screen
sharing, recording, whiteboards, polls, breakout rooms, chat,
translation-aware rooms, AI-assisted experiences, prebuilt UI, targeted
customization, and fully headless custom UI.

## What people get in your app

One room for people who otherwise couldn't talk to each other. Turn on what you need:

- **[Sign language](https://mediasfu.com/sign-language).** A 3D avatar signs what people say, in American or British Sign Language. Signing in ASL becomes captions and a voice (beta).
- **[Live translation](https://mediasfu.com/live-translation-api).** Everyone speaks their own language and hears the others in theirs, with live captions, in 50+ languages.
- **[AI agents by web and phone](https://mediasfu.com/ai-agents).** They hold a real conversation. You read along live, and a person can take over mid-call.
- **[Widgets](https://mediasfu.com/widgets/).** Calls and AI agents to embed in your website.

**Already meeting in Zoom, Teams or Google Meet?** [Meeting Assist](https://mediasfu.com/meeting-assist) adds live translation, captions and AI notes to the call you are in, with the Chrome extension or the MediaSFU app on Windows, Mac, Linux, iPhone and Android. Nobody else in the call installs anything. It is a MediaSFU product of its own, beside this SDK.

**New here?** [Expo guide](https://mediasfu.com/docs/sdks/react-native-expo/) · [All SDKs](https://mediasfu.com/docs/sdks/) · [Recipes to copy](https://mediasfu.com/docs/usage/copy-paste-recipes/)

<p align="center">
  <a href="https://mediasfu.com/storybook/?path=/story/mediasfu-components-modern-mediasfu-generic--default">
    <img src="https://mediasfu.com/images/demos/showcase_all.webp" width="960" alt="MediaSFU product showcase: calls, classrooms, broadcasts, live commerce, and AI experiences" />
  </a>
</p>

<p align="center"><a href="https://mediasfu.com/storybook/?path=/story/mediasfu-components-modern-mediasfu-generic--default">Open the live ModernMediasfuGeneric preview →</a></p>

## Sign language in every conversation

<a href="https://mediasfu.com/sign-language"><img align="right" width="220" src="https://mediasfu.com/images/usecases/sign-assist-signer-560.webp" alt="A woman signs hello to her camera"></a>

Deaf and hearing people meet in the same room, each in their own language.

- **Speech becomes signing.** A 3D avatar signs what people say, in American (ASL) or British Sign Language (BSL).
- **Signing becomes captions and a voice (beta).** Someone signs ASL to an ordinary camera, one sign at a time for now. Everyone reads it, and can hear it, in English or over 90 other languages.
- **One field on your server.** Your app doesn't change: the room it already shows has the avatar and the captions.

```ts
// On your server, with your account's API key: npm install mediasfu-shared
import {
  createRoomOnMediaSFU,
  getSignAssistOnMediaSFU,
  stopSignAssistOnMediaSFU,
} from 'mediasfu-shared/methods';

const account = {
  apiUserName: process.env.MEDIASFU_API_USERNAME!,
  apiKey: process.env.MEDIASFU_API_KEY!,
};

const created = await createRoomOnMediaSFU({
  payload: {
    action: 'create', userName: 'dana', duration: 60, capacity: 10, eventType: 'conference',
    signAssist: {
      signers: ['dana'],
      avatar: true,
      voice: true, // also speak what is signed
      outputLanguage: 'es', // captions and voice from signing; English when left out
    },
  },
  ...account,
});

if (!created.success || !created.data || !('roomName' in created.data)) {
  throw new Error(JSON.stringify(created.data)); // for example SIGN_ASSIST_NOT_ENABLED
}
const { roomName } = created.data;

// While the room runs: state, minutes and charge so far. Or stop it early.
await getSignAssistOnMediaSFU({ roomName, ...account });
await stopSignAssistOnMediaSFU({ roomName, ...account });
```

`signers` are the user names whose signing is read. For BSL, use `signLanguage: 'bfi'` with `signers: []`: the avatar signs
what is said.

In meetings from $0.06 a minute for the avatar alone. This example, with one person signing, the avatar and the voice, is
$0.25 a minute. On any paid plan, and we turn it on for your account when you ask. [All prices](https://mediasfu.com/docs/usage/sign-assist-pricing/)

**[See it](https://mediasfu.com/sign-language)** · **[API](https://mediasfu.com/sign-language-api)** · **[Guide](https://mediasfu.com/docs/usage/sign-assist/)** · **[Request access](https://mediasfu.com/support)**

## Install

```bash
npx create-expo-app@latest my-room --template blank-typescript
cd my-room
npx expo install mediasfu-reactnative-expo expo-dev-client expo-asset expo-audio expo-camera \
  expo-clipboard expo-constants expo-font expo-image-manipulator expo-image-picker \
  expo-screen-orientation @expo/vector-icons @react-native-async-storage/async-storage \
  @react-native-picker/picker react-native-gesture-handler react-native-reanimated \
  react-native-safe-area-context react-native-worklets
```

Works with Expo 57 and 58. Use `npx expo install`, not `npm install`, and keep the whole list: Expo then picks the
versions that fit your app. npm alone mixes parts of different Expo versions, and the app does not start.

Needs Node.js 22.11 or newer. Use an Expo development build for native WebRTC features;
Expo Go does not contain every native module required by a real-time media app.

## Configure camera and microphone access

Add the included config plugin to your Expo configuration:

```json
{
  "expo": {
    "plugins": [
      [
        "mediasfu-reactnative-expo",
        {
          "cameraPermission": "Allow this app to use your camera",
          "microphonePermission": "Allow this app to use your microphone"
        }
      ]
    ]
  }
}
```

The plugin also prepares screen sharing. An app that never shares the screen can add `"screenShare": false`, which leaves
out the iPhone screen-share extension and its app group.

Create a development build after changing native permissions:

```bash
npx expo run:android
```

On Windows, see [Building for Android on Windows](#building-for-android-on-windows) if the build stops.

On macOS, use `npx expo run:ios`. Test microphone, camera, audio routing,
backgrounding, and screen capture on physical devices before release.

## First working room

```tsx
import { MediasfuRoom } from 'mediasfu-reactnative-expo';

export default function App() {
  return (
    <MediasfuRoom credentials={{ apiUserName: 'your-api-username', apiKey: 'your-64-character-api-key' }} />
  );
}
```

That is a complete room: the Create / Join form, video, chat, screen sharing and leave.

**In your app, the key stays on your server.** Give the address of your two routes in place of `credentials`. With a
name, the person goes straight in:

```tsx
<MediasfuRoom
  preset="call"              // call, meeting, webinar, broadcast or audio
  room="p12345678"           // leave it out to create a room
  name="ava"                 // leave it out to show the form
  server="https://your-app.com/api/mediasfu" // your routes, see the room service below
  config={{
    logo: require('./logo.png'),
    colors: { accent: '#0f766e', background: '#06121a' },
    hide: ['record', 'polls'],
    start: { microphone: true, camera: true },
  }}
  onError={(error) => console.warn(error.message)}
  onEnded={() => navigation.navigate('ThankYou')}
/>
```

Everything is optional, and your editor offers every value. `MediasfuRoom` also takes all options of
`ModernMediasfuGeneric`, the room underneath it, such as `uiOverrides`. Rooms you already have keep working as they are.

Give the room a whole screen. It keeps clear of the notch and the home bar by itself. On Android, the back button closes
an open window first and asks before the person leaves the call. When your app takes the room off the screen, the person
leaves the call: the microphone, the camera and the connection stop.

> **Credentials are for your own device only.** They can be read out of an app. See
> [your own room service](#mediasfu-cloud-or-an-application-owned-room-service).

#### The address of your server while you build

A phone needs the full address, `/api/mediasfu` alone is not enough. For a server on your own computer:

| Your app runs on | `server` |
| --- | --- |
| The iPhone simulator | `http://localhost:3000/api/mediasfu` |
| The Android emulator | `http://10.0.2.2:3000/api/mediasfu` |
| A real phone in the same Wi-Fi | your computer's address, for example `http://192.168.1.20:3000/api/mediasfu` |
| A browser, with `npx expo start --web` | any full address, or `/api/mediasfu` on the same address |

Plain `http://` is for debug builds. A released app needs `https://`.

## Choose an integration path

### Self-hosted MediaSFU

For a MediaSFU Open deployment, give the prebuilt room its reachable server
URL. A physical device cannot reach your computer through the device's own
`localhost`; use a TLS URL or an address reachable from that device.

```tsx
import React from 'react';
import { SafeAreaView, StyleSheet } from 'react-native';
import { ModernMediasfuGeneric } from 'mediasfu-reactnative-expo';

export default function RoomScreen() {
  return (
    <SafeAreaView style={styles.screen}>
      <ModernMediasfuGeneric
        localLink="https://media.example.test"
        connectMediaSFU={true}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({ screen: { flex: 1 } });
```

The URL is illustrative. Replace it with your approved MediaSFU server.

**MediaSFU Open is your own running media server.** You deploy and operate it,
then point `localLink` at its device-reachable HTTPS/LAN URL. The prop does not
start a server, and a physical phone's `localhost` is the phone itself.

### MediaSFU Cloud or an application-owned room service

Keep reusable MediaSFU authority in your authenticated backend. Never put a
long-lived MediaSFU API key in source code, Expo public environment variables,
an over-the-air update, AsyncStorage, or a shipped application bundle.

With `MediasfuRoom`, the address is enough. It sends the room, never a key, to `<server>/create-room` and
`<server>/join-room`; [the guide](https://mediasfu.com/docs/usage/secure-backend-proxy/) has both routes. Your own sign-in
goes along like this, read again for every request:

```tsx
<MediasfuRoom
  server={{
    url: 'https://your-app.com/api/mediasfu',
    headers: async () => ({ Authorization: `Bearer ${await getYourAppSessionToken()}` }),
  }}
/>
```

For the other rooms, the package exports create and join callback types. Their legacy shape includes
credential fields, but a safe adapter accepts only the room payload and never
forwards those fields:

```ts
import type {
  CreateRoomOnMediaSFUType,
  JoinRoomOnMediaSFUType,
} from 'mediasfu-reactnative-expo';

type RoomResult = Awaited<ReturnType<CreateRoomOnMediaSFUType>>;

async function postRoomPayload(
  endpoint: string,
  payload: unknown,
): Promise<RoomResult> {
  const response = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  const body = await response.json().catch(() => ({}));
  if (!response.ok || body.success === false) {
    // Return the reason, so the room can show it.
    return {
      success: false,
      data: { error: body.error ?? `Room request failed (${response.status}).` },
    };
  }
  return { success: true, data: body.data };
}

export const createMediaSFURoom: CreateRoomOnMediaSFUType = async ({
  payload,
}) => postRoomPayload('https://api.example.test/rooms/create', payload);

export const joinMediaSFURoom: JoinRoomOnMediaSFUType = async ({
  payload,
}) => postRoomPayload('https://api.example.test/rooms/join', payload);
```

Mount the modern room with both callbacks and no credentials:

```tsx
<ModernMediasfuGeneric
  createMediaSFURoom={createMediaSFURoom}
  joinMediaSFURoom={joinMediaSFURoom}
/>
```

Replace `https://api.example.test` with your own HTTPS backend. It must
authenticate the user, enforce room and role policy, call MediaSFU with
protected authority, and return only the room data the user may receive.

### The options you need first

| You want to | `MediasfuRoom` | `ModernMediasfuGeneric` |
| --- | --- | --- |
| Try it on your own device | `credentials` | `credentials` |
| Keep the key on your server | `server` | `createMediaSFURoom` and `joinMediaSFURoom`, both |
| Skip the form: name and room come from your app | `name` and `room` | `noUIPreJoinOptions` with `autoProceedPreJoin` ([example](#skip-the-join-form)) |
| Show your logo, your colors, a light room | `config` | `config` |
| Leave out buttons | `config.hide`, or a `preset` | `config.hide` |
| Start with the microphone or camera on | `config.start` | `config.start` |
| Know why a room did not start | `onError` | `onPreJoinError` |
| Know when the call is over | `onEnded` | `onRoomEnded` |
| Replace a button, a card or a window | `uiOverrides` | `uiOverrides` |
| Use your own MediaSFU Open server | `localLink` | `localLink` |
| Build every screen yourself | [`useMediasfuRoom()`](#your-own-screens) | `useMediasfuHeadless()` |

Every option is explained in your editor when you point at it. A misspelt one is named in the console.

### Hide a button

```tsx
<MediasfuRoom server="https://your-app.com/api/mediasfu" config={{ hide: ['screenShare', 'record'] }} />
```

The parts are `microphone`, `camera`, `screenShare`, `leave`, `people`, `chat`, `menu`, `record`, `polls`, `whiteboard`,
`breakoutRooms`, `translation`, `invite`, `devices`, `display`, `theme`, `eventSettings`, `requests`, `waiting`, `coHost`,
`permissions` and `panelists`. Hiding is about the screen. What a person may do is decided by your server when it creates the
room.

### Your own screens

The people, their video, the controls and the error in one hook. `engine` is the connection and everybody's sound; put it
anywhere, it shows nothing:

```tsx
import { Button, Text, View } from 'react-native';
import { RTCView } from 'react-native-webrtc';
import { useMediasfuRoom } from 'mediasfu-reactnative-expo';

export function Call() {
  const room = useMediasfuRoom({ room: 'p12345678', name: 'ava', server: 'https://your-app.com/api/mediasfu' });
  return (
    <View style={{ flex: 1 }}>
      {room.engine}
      {room.people.map((person) => (
        <View key={person.name} style={{ flex: 1 }}>
          {person.video && <RTCView streamURL={person.video.toURL()} objectFit="cover" style={{ flex: 1 }} />}
          <Text>{person.name}</Text>
        </View>
      ))}
      <Button title={room.micOn ? 'Mute' : 'Unmute'} onPress={room.controls.toggleMic} />
      <Button title="Leave" onPress={() => room.controls.leave()} />
      {room.error && <Text>{room.error.message}</Text>}
    </View>
  );
}
```

`person.video` is `null` while the camera is off. `room.ended` is true once the person is out, and `room.retry()` starts
again: nothing starts by itself.

`ModernMediasfuGeneric` opens the Create / Join form. The classic rooms (`MediasfuGeneric`, `MediasfuConference` and so
on) open a page that asks for an existing room's token, unless you pass `PrejoinPage={PreJoinPage}`.

### Skip the join form

`<MediasfuRoom room={roomName} name={userName} server="https://your-app.com/api/mediasfu" />` does it. With `ModernMediasfuGeneric`:

Your app knows the person and the room. This joins at once and then shows the complete MediaSFU screen:

```tsx
import { ModernMediasfuGeneric } from 'mediasfu-reactnative-expo';
import { createMediaSFURoom, joinMediaSFURoom } from './room-proxy'; // the two functions above

export function Call({ roomName, userName, onDone }) {
  return (
    <ModernMediasfuGeneric
      createMediaSFURoom={createMediaSFURoom}
      joinMediaSFURoom={joinMediaSFURoom}
      autoProceedPreJoin
      noUIPreJoinOptions={{ action: 'join', meetingID: roomName, userName }}
      onPreJoinError={(error) => console.warn(error.message)}
      onRoomEnded={onDone}
    />
  );
}
```

To create the room instead, pass
`{ action: 'create', userName, duration: 60, capacity: 10, eventType: 'conference' }`. A `userName` has 2 to 10 letters or
digits and starts with a letter.

### Embed the room in an Expo layout

Give the parent `View` the intended width and height. The generic measures that
boundary with `onLayout`, then uses the same dimensions for orientation,
controls, sidebars, `MainContainer`, `MainAspect`, `MainScreen`, and UI
overrides. If your layout already knows the size, pass
`containerDimensions={{ width, height }}`. This works in native development
builds and Expo Web without treating `Dimensions.get('window')` as the embedded
room size.

## Reuse SDK panels in your own layout

Headless mode can combine your application layout with exported SDK controls.
Keep the room engine mounted with `returnUI={false}`, receive its parameter
publications, and pass the latest room parameters to the panel you import.

Keep modal visibility connected to the room:

1. Open the panel through the room's matching updater, such as
   `updateIsRecordingModalVisible(true)`.
2. Bind the component's `isRecordingModalVisible` prop to the current room
   value, and make its `onClose` callback call
   `updateIsRecordingModalVisible(false)`.
3. Pass the current room parameters and the component's required callbacks,
   including recording confirmation and start actions.
4. Customize supported styles, wrappers, or overrides without replacing the
   underlying room callbacks.

Visibility props differ between components; use the exported component's
contract, not a generic `isVisible` prop for every panel. Do not maintain a
second independent visibility flag. With headless mode, built-in sidebar
navigation is not your application's navigation.

Opening a panel does not start recording or grant media permission. Keep
confirmation, permission checks, and teardown under the room engine's control.

## Render the standard UI from one headless engine

`ModernMediasfuGenericHead` can place the complete standard Expo/React Native
UI elsewhere in your component tree without starting another room. The
original Generic still owns sockets, transports, media, state, modal
visibility, and sidebar navigation.

```tsx
import { View } from 'react-native';
import {
  ModernMediasfuGeneric,
  ModernMediasfuGenericHead,
  useMediasfuHeadless,
} from 'mediasfu-reactnative-expo';

export function RelocatedStandardRoom() {
  const room = useMediasfuHeadless();

  return (
    <View style={{ flex: 1 }}>
      <ModernMediasfuGeneric
        returnUI={false}
        renderUIExternally
        sourceParameters={room.sourceParameters}
        updateSourceParameters={room.updateSourceParameters}
        onMediaChanged={room.onMediaChanged}
      />
      <ModernMediasfuGenericHead parameters={room.parameters} />
    </View>
  );
}
```

Do not mount a second Generic for the visible surface. Keep the source seed
stable; the Head reads through the engine's pure `getCurrentParams()` function
and never calls `getUpdatedAllParams()` while rendering.

## Sign-language assistant (MediaSFU Cloud)

Ask for MediaSFU's sign-language assistant when you create a room. It turns the listed signers' signing into captions
(and into speech with `voice: true`), and its avatar can sign what is spoken. It is paid per started minute from the
account's sign credit, so create these rooms from your server with the account API key.

```ts
import {
  createRoomOnMediaSFU,
  getSignAssistOnMediaSFU,
  stopSignAssistOnMediaSFU,
} from 'mediasfu-reactnative-expo';

const created = await createRoomOnMediaSFU({
  payload: {
    action: 'create',
    userName: 'host01',
    duration: 60,
    capacity: 10,
    signAssist: { signers: ['host01'], avatar: true, required: false }, // or simply: signAssist: true
  },
  apiUserName,
  apiKey,
});

const data = created.data;
if (data && 'error' in data) {
  console.error(data.code, data.error); // for example 'SIGN_CREDITS_REQUIRED' (HTTP 402)
} else if (data) {
  console.log(data.signAssist?.state); // 'joining' or 'joined'; 'refused' with a reason when required is false
}

// Later: state, minutes and charge so far, and a caption stream for your own player; or stop it early.
const status = await getSignAssistOnMediaSFU({ roomName: 'your-room-name', apiUserName, apiKey });
await stopSignAssistOnMediaSFU({ roomName: 'your-room-name', apiUserName, apiKey });
```

- `signers`: up to 4 participant names (2-10 letters or digits) whose signing is read. Default: the creating `userName`.
  An empty list with the avatar on is avatar-only.
- `required` (default `true`) refuses the whole create when the assistant cannot come (`SIGN_CREDITS_REQUIRED`,
  `SIGN_ASSIST_NOT_ENABLED`, `SIGN_ASSIST_UNAVAILABLE`, ...). With `false` the room opens without it.
- A refused create keeps `error` as before and adds the server's `code` and the HTTP `status`.

### Change who signs, choose the sign language

These need `mediasfu-shared` 1.8.0 or later.

```ts
import {
  updateSignAssistSignersOnMediaSFU,
  updateSignAssistOutputLanguageOnMediaSFU,
  getSignAssistLanguagesOnMediaSFU,
} from 'mediasfu-reactnative-expo';

// While the room runs: whose signing is read from now on (a guest can be named before joining, by the exact name).
await updateSignAssistSignersOnMediaSFU({ roomName: 'your-room-name', signers: ['host01', 'guest7'], apiUserName, apiKey });

// The language of the captions and voice from signing ('' is English); on create, send signAssist.outputLanguage. It does
// not change the sign language the avatar signs in, or the price. The status read carries outputLanguage.
await updateSignAssistOutputLanguageOnMediaSFU({ roomName: 'your-room-name', outputLanguage: 'fr', apiUserName, apiKey });

// The sign languages a create can ask for now. American Sign Language ('ase') is the default; a language with
// readsSigning false (such as British Sign Language, 'bfi') is avatar only: send no signers and no voice.
const langs = await getSignAssistLanguagesOnMediaSFU({ apiUserName, apiKey });
const bsl = langs.success ? langs.data.find((l) => l.code === 'bfi') : undefined;
const signAssist = bsl ? { avatar: true, signers: [], signLanguage: bsl.code } : true;
```

### Send fields this SDK does not type yet, and read the whole reply

When MediaSFU adds a room field, you can use it the day it ships, with no SDK update: put it in `extra`, and read new
reply fields from `raw`. The server still checks every field, so `extra` is no way around a rule.

```ts
import { createRoomOnMediaSFU, joinRoomOnMediaSFU } from 'mediasfu-reactnative-expo';

const created = await createRoomOnMediaSFU({
  payload: {
    action: 'create',
    userName: 'host01',
    duration: 60,
    capacity: 10,
    signAssist: { signers: ['host01'], avatar: true },
    extra: { someNewField: true }, // sent as is beside the typed fields
  },
  apiUserName,
  apiKey,
});

if (!created.success) {
  const error = created.data as { error: string; code?: string; status?: number } | null;
  console.error(error?.code, error?.status, created.raw); // the server's code, the HTTP status, its whole reply
} else {
  console.log(created.raw?.someNewReplyField); // any reply field, typed or not
}

const joined = await joinRoomOnMediaSFU({
  payload: { action: 'join', meetingID: 'your-room-name', userName: 'guest1', extra: { someNewField: 1 } },
  apiUserName,
  apiKey,
});
console.log(joined.raw); // also on a refusal, beside data.code and data.status
```

- `extra` on create and join options (and the body of `stopSignAssistOnMediaSFU`): each field is sent unless a typed
  field already sets it. `action`, `userName`, `meetingID` and the credentials can never be set from `extra`.
- `raw` on every create, join and sign assist result: the server's JSON reply as received, on success and on refusal.
  `data` is unchanged. `raw` is absent when the request never reached MediaSFU or the reply was not JSON.
- Prices and quality are not SDK options, in `extra` or anywhere else: MediaSFU sets them on the server.

## Headless quick start

Headless mode keeps MediaSFU's room and media runtime mounted while your Expo
screen owns everything the user sees. Use an Expo development build; Expo Go
does not contain every native WebRTC module required by this path.

```tsx
import React from 'react';
import { Button, Text, View } from 'react-native';
import {
  ModernMediasfuGeneric,
  useMediasfuHeadless,
} from 'mediasfu-reactnative-expo';

export function HeadlessRoom() {
  const room = useMediasfuHeadless();

  return (
    <View style={{ flex: 1 }}>
      <ModernMediasfuGeneric
        localLink="https://media.example.test"
        returnUI={false}
        noUIPreJoinOptions={{ action: 'create', userName: 'host', duration: 60, capacity: 10, eventType: 'conference' }}
        onPreJoinError={(error) => console.warn(error.message)}
        sourceParameters={room.sourceParameters}
        updateSourceParameters={room.updateSourceParameters}
        onMediaChanged={room.onMediaChanged}
      />

      <Text>{room.ready ? 'Room ready' : 'Connecting…'}</Text>
      <Text>{room.participants.length} participants</Text>
      <Button title="Microphone" onPress={() => void room.controls.toggleMic()} />
      <Button title="Camera" onPress={() => void room.controls.toggleCamera()} />
      <Button
        title="Leave room"
        onPress={() => void room.controls.leave(false, false)}
      />
      <Button
        title="End for everyone"
        onPress={() => void room.controls.leave(false, true)}
      />

      {/* Keep these mounted so remote participants remain audible. */}
      {room.audioComponents}
    </View>
  );
}
```

The hook owns one stable `sourceParameters` seed and always replaces its latest
parameter snapshot when `updateSourceParameters` fires. Bind `onMediaChanged`
as shown so stream changes update your screen without a polling loop. Use
`room.controls`, `room.moderation`, `room.session`, and `room.produce` for
actions, and never retain an old `room.parameters` value.

Do not call `getUpdatedAllParams()` to read state during render or polling—it
publishes. Pure reads use `getCurrentParams()`. Replace the example URL with a
server reachable from the physical device, and keep reusable cloud authority
behind your authenticated backend before release.

## Prebuilt room experiences

The main package entry exports:

```ts
import {
  MediasfuGeneric,
  MediasfuConference,
  MediasfuWebinar,
  MediasfuBroadcast,
  MediasfuChat,
  ModernMediasfuGeneric,
} from 'mediasfu-reactnative-expo';
```

`ModernMediasfuGeneric` is the preferred broad default. Conference, webinar,
broadcast, and chat variants start with different layouts and participation
expectations. `MediasfuGeneric` remains available for the classic interface.

## Custom UI and media operations

The package also exports rendered components and lower-level operations:

```ts
import {
  ParticipantsModal,
  AudioGrid,
  FlexibleGrid,
  clickAudio,
  clickVideo,
  clickScreenShare,
  processConsumerTransports,
  launchConfirmExit,
} from 'mediasfu-reactnative-expo';
```

- `ParticipantsModal` renders the participant workspace.
- `AudioGrid` and `FlexibleGrid` render audio-only and flexible video layouts.
- `clickAudio` and `clickVideo` change local microphone or camera state.
- `processConsumerTransports` establishes remote-media consumers.
- `clickScreenShare` starts or stops the package screen-sharing flow.
- `launchConfirmExit` opens participant exit confirmation.

These operations require the complete live parameter object created by the
active room. Do not fabricate a partial object: it must contain the current
socket, transports, producers, consumers, permissions, streams, and callbacks.

Participant membership and remote media are separate signals. Seeing a name in
the participant list does not prove that audio or video is being consumed.
Confirm playback on another device. When paginating video, preserve producer
and consumer state across pages; leaving the visible page is not the same as
pausing or closing a participant's media.

## Screen sharing and collaborative surfaces

`clickScreenShare` handles the package screen-share path. Operating-system
capture support and prompts vary, so test start, denial, stop, backgrounding,
and return-to-room behavior on every supported OS.

The package also exports `Screenboard`, `ScreenboardModal`, `Whiteboard`, and
`captureCanvasStream`. Those are supplied collaboration surfaces; they do not
make every arbitrary native view or canvas shareable automatically. Screen
annotation and screen capture are distinct workflows.

## Screen-share audio

When a participant shares a browser tab or screen together with its sound, everyone in the room hears it, including
Android and iOS users. The audio plays through its own card, labelled `<name> · Screen audio`, which appears while sound
is playing. It never counts as the sharer speaking, so it does not move the active-speaker tile or the sharer's audio
level. Tapping the card mutes or unmutes the screen audio on that device only.

| Platform | Hears screen audio | Can share screen audio |
|---|---|---|
| Android and iOS apps | Yes | Only through [your own capture](#your-own-screen-capture) that supports audio |
| Web build in Chrome, Edge, Opera or Brave on desktop | Yes | Yes, for a tab (and the whole screen on Windows and ChromeOS) |
| Web build in Firefox, Safari or a mobile browser | Yes | No: the share is video only and no audio prompt is shown |

On a web build that can capture audio, starting a screen share first asks **Share audio too?** with **Screen + audio**,
**Screen only** and **Cancel**, then opens the browser's picker. Nothing changes on media servers that do not accept
screen audio: the share stays video only and the question is not shown.

The room parameters let you change the default:

```tsx
import { toggleScreenAudio } from 'mediasfu-reactnative-expo';

parameters.updateScreenAudioMode('always'); // 'ask' (default), 'always' or 'never'
parameters.updateScreenAudioEnabled(false); // never request screen audio

// Mute or unmute the audio you are sharing without stopping the screen share.
toggleScreenAudio({ parameters });
```

`ScreenAudioPlayer` and `ScreenAudioPrompt` are exported if you build your own room UI.

## Screen sharing and virtual backgrounds on Android and iOS

Since 2.10.0 the SDK shares the screen natively (Android MediaProjection, iOS ReplayKit broadcast
extension) and runs blur and picture backgrounds on the camera (ML Kit on Android, Vision on iOS 15+). The **Share
Screen** button and **Settings → Virtual Background** work in every prebuilt room. Add the package's config plugin (`"plugins": ["mediasfu-reactnative-expo"]`) and use a development build. Expo Go
cannot share the screen or run virtual backgrounds, because it cannot load the SDK's native code.

Setup, store notes and the code API: [docs/SCREEN_SHARE_AND_BACKGROUNDS.md](docs/SCREEN_SHARE_AND_BACKGROUNDS.md).

### Your own screen capture

To use a different capture, for example one that also captures system audio, hand it to the room and the SDK does the
rest: it publishes the stream as a screen share with the usual screen layout, stop handling and, when the media server
supports it, the stream's audio as screen audio. It replaces the built-in capture on every platform.

```tsx
import { Platform } from 'react-native';
import { ModernMediasfuGeneric, ScreenCaptureProvider } from 'mediasfu-reactnative-expo';

const screenCapture: ScreenCaptureProvider = {
  // Return the stream to share, or null if the user cancelled. Throwing shows "Could not share screen".
  getDisplayMedia: async ({ width, height, frameRate, audio }) =>
    myScreenCapture.start({ width, height, frameRate, audio }),
  // Only if your capture can include device or app audio; enables the "Share audio too?" question.
  supportsAudio: Platform.OS === 'android',
  // Runs once when the share stops (share button, host action, or the video track ending).
  onStop: () => myScreenCapture.stop(),
};

<ModernMediasfuGeneric credentials={credentials} uiOverrides={{ screenCapture }} />;
```

`screenCapture` can also be just the `getDisplayMedia` function. It is used on every platform when set, so a web build
can share a canvas or another custom source the same way. To replace the whole start flow instead, pass
`uiOverrides.startShareScreen` as `{ implementation }` or `{ wrap: (defaultStart) => ... }`.

Test your capture on physical devices: platform permissions, the Android foreground-service notification and the iOS
broadcast picker belong to your app.

## Connection errors

When a room cannot be joined, the welcome and pre-join pages say why instead of showing a generic failure. For your own
flows, `connectSocket` rejects with a `MediaSocketConnectError`:

| Field | Meaning |
|---|---|
| `phase` | `before-open` (the server could not be reached), `after-open` (the connection closed before the room was ready), `rejected` (the media server refused the join and said why) or `timeout` |
| `reason`, `stage` | Why the media server refused the join, when `phase` is `rejected` |
| `elapsedMs`, `online` | How long the attempt took, and whether the device reported a network connection |
| `retryable` | `false` when trying again with the same credentials cannot succeed |

```tsx
import { describeMediaSocketError, isRetryableMediaSocketError } from 'mediasfu-reactnative-expo';

try {
  await connectSocket({ apiUserName, apiToken, link });
} catch (error) {
  showAlert({ message: describeMediaSocketError(error), type: 'danger' });
  if (!isRetryableMediaSocketError(error)) {
    // Ask your backend to join the room again for fresh credentials.
  }
}
```

| Reason | What the user sees | Retry? |
|---|---|---|
| `invalid-credentials` | The room did not accept these credentials. Check the room ID and your access, or rejoin the room. | No. Rejoin through your backend; joining the same name twice replaces the earlier credentials. |
| `meeting-minutes-unavailable` | This room cannot start because its account has no meeting minutes left. Contact the room host. | No |
| `invalid-request` | The connection request was incomplete or invalid. Check the room details and try again. | No |
| `api-check-failed` | The media server could not verify this room right now. Please try again shortly. | Yes |
| Any other refusal | The media server closed the connection before the room was ready. Please try again. | Yes |

Refusals that cannot succeed are never retried automatically. Failures caused by the device being offline or unable to
reach the server do not count toward the join page's limit of ten attempts.

## Exit and cleanup

Host exits remain backward compatible: `room.controls.leave()` ends a
host-owned room because `endRoomOnHostExit` defaults to `true`. To disconnect
the host while keeping the room, duration timer, and other participants active
for later rejoin, call `room.controls.leave(false, false)`. The first argument
is the existing `ban` option; the second is `endRoomOnHostExit`.

The built-in classic and modern confirmation surfaces present **Leave room**
and **End for everyone** to a host. Participants keep the ordinary leave path.

After any participant or host exit:

1. Handle the room's exit result.
2. Stop tracks owned by your application.
3. Remove app-owned subscriptions and timers.
4. Close the room screen.
5. Clear cached participant and media state before another room opens.

Use the returned action result and room events to update your navigation. Do not
infer a room-wide end from an ordinary participant exit or from a host choosing
the keep-room option.

## Recording

Use `RecordingModal`, `startRecording`, and `stopRecording` for in-room
recording controls. The room also handles `recordingNotice` and
`roomRecordParams`, so participants can see the current recording state and
the in-progress notice supplied by MediaSFU.

Listing, playing, or downloading completed recordings is an account and
backend workflow, not a requirement for the in-room Expo SDK. Connect that
workflow to the MediaSFU recording service your product uses when you want a
recording library in your app.

## Virtual backgrounds and breakout rooms in a custom Expo UI

Keep `ModernBackgroundModal` mounted with the room and drive it from the newest
parameter publication. Render self-view from
`useMediasfuHeadless().localVideo`, which prefers the active virtual stream over
the raw camera. This keeps the device preview consistent with the media sent to
other participants.

For breakout rooms, reuse `ModernBreakoutRoomsModal` with the current room bag,
save assignments before Start, and render validation failures in your screen.
Do not model a breakout by hiding cards: the SDK room transition updates
membership and pauses/resumes consumers for the participant's active room.

## Release checklist

1. Confirm that create and join authority remains in your backend.
2. Test `401`, `403`, `404`, `429`, and `5xx` responses with safe messages.
3. Test microphone, camera, remote audio/video, screen sharing, and exit with at
   least two physical devices.
4. Test permission denial, backgrounding, interrupted connections, and cleanup.
5. Verify that no long-lived credential is present in the JavaScript bundle,
   source maps, logs, screenshots, or over-the-air update.

## Package boundaries

- Import public APIs from `mediasfu-reactnative-expo`; do not depend on internal
  `dist` or `src` paths.
- Native mediasoup/WebRTC transport packages are implementation dependencies,
  not separate MediaSFU SDK choices.

## Troubleshooting

| What you see | Likely cause | What to do |
|---|---|---|
| "The room did not accept these credentials…" | The media server refused the room credentials, often because the same name joined twice and the newer join replaced them. | Join the room again through your backend to get fresh credentials. See [Connection errors](#connection-errors) for the other reasons. |
| "You appear to be offline…" or "Could not reach the media server…" | The device has no network, or a firewall or proxy blocks the media server. | Check the connection and try again. These attempts do not count toward the join limit. |
| "Unable to connect. Check your credentials and try again." | The room service rejected the credentials, or your create/join backend returned an error. | Check the API username and key on your server, and make sure your create/join adapters pass the room service's response through. For MediaSFU Open, use an address the device can reach — on a physical phone, `localhost` is the phone itself. |
| The camera or microphone never starts | The config plugin is missing, or access was denied. | Add the plugin as shown in [Configure camera and microphone access](#configure-camera-and-microphone-access), rebuild the app, then grant access in the device settings. |
| "You must turn on your video before you can start recording" | The recording is set to capture video while your camera is off. | Turn the camera on first, or switch the recording to audio only. The same applies to audio recordings and the microphone. |
| "You can only re-configure recording after pausing it" | Recording settings are locked while a recording is running. | Pause the recording, change the settings, then resume. |
| "You cannot turn off your camera while recording video…" | Turning the camera off would interrupt the recording. | Pause or stop the recording first. |
| A message ending in "Access denied by host." | The host has restricted that action for participants. | Ask the host to change the participant's permissions. |
| "Screen share is not allowed when whiteboard is active" | Screen sharing and the whiteboard cannot run at the same time. | Close the whiteboard, then start screen sharing. |
| Your own Jest test stops with "Cannot use import statement outside a module" | The SDK is written in ES modules, which Jest does not read inside `node_modules`, and a real room needs a phone. | Put a stand-in at the top of the test: `jest.mock('mediasfu-reactnative-expo', () => ({ MediasfuRoom: () => null }));` |

After updating the SDK, delete `android/app/build/generated/assets` (or run `gradlew clean`) before a release build.
Otherwise the app can keep the JavaScript of the version before.

### Building for Android on Windows

If the build stops with `ninja: error: mkdir(...): No such file or directory`, some file paths are longer than Windows
allows by default. Once per computer: switch on long paths in Windows, and install CMake 4.1.1 or newer (it brings ninja
1.12.1) in Android Studio (SDK Manager, SDK Tools, Show Package Details). Then add this to `defaultConfig` in
`android/app/build.gradle`, with your own user name:

```gradle
externalNativeBuild { cmake { arguments "-DCMAKE_MAKE_PROGRAM=C:/Users/YOU/AppData/Local/Android/Sdk/cmake/4.1.1/bin/ninja.exe", "-DCMAKE_OBJECT_PATH_MAX=1024" } }
```

`npx expo prebuild --clean` writes that file again, so add the line again after it. Builds on a Mac, on Linux or in Expo's
cloud don't need this.

## Support

- SDK guides and generated API references: <https://mediasfu.com/docs/>
- Expo room operations guide: <https://mediasfu.com/docs/usage/expo-room-operations>
- Complete headless guide: <https://mediasfu.com/docs/usage/headless>
- REST API Sandbox — run GET/POST requests and copy code: <https://mediasfu.com/sandbox>
- Create and manage MediaSFU API keys: <https://mediasfu.com/api-keys>
- Developer Console and room API guide: <https://mediasfu.com/documentation>
- MediaSFU Open — deploy your own media server: <https://github.com/MediaSFU/MediaSFUOpen>
- Issues: <https://github.com/MediaSFU/MediaSFU-ReactNative-Expo/issues>
- Changelog: [CHANGELOG.md](CHANGELOG.md)
- License: MIT

## Working examples

- [MediaSFU QuickStart Apps](https://github.com/MediaSFU/MediaSFU-QuickStart-Apps) — runnable Cloud, MediaSFU Open, custom-prejoin, backend-proxy, and custom-UI examples across SDKs.
- [SpacesTek Initial](https://github.com/MediaSFU/SpacesTekInitial) → [Final](https://github.com/MediaSFU/SpacesTekFinal) → [Advanced](https://github.com/MediaSFU/SpacesTekAdvanced) — a staged path from a starter room to a product-owned Spaces-style experience.
- [MediaSFU Agents](https://github.com/MediaSFU/Agents) — multimodal voice/vision agent starters across supported frameworks.
- [MediaSFU VOIP](https://github.com/MediaSFU/VOIP) — telephony, dialer, room-lifecycle, and agent/human handoff reference clients.

## Camera simulcast and recording bitrate

Camera simulcast is disabled automatically for `chat` rooms and rooms with a configured capacity of exactly two. This uses the room's configured capacity, not the number of participants currently connected. Larger rooms retain simulcast unless `simulcastOff: true` is supplied.

Single-encoding mode uses the full-resolution camera layer and preserves its bitrate and frame-rate limits. Screen-sharing and audio encodings are unchanged. Enabling recording no longer adds a 20% camera bitrate or initial-bitrate uplift.

The server's join-response `capacity` takes precedence. For servers that omit it, supply `roomCapacity: 2` as a client-side hint. Programmatic room creation also uses `noUIPreJoinOptions.capacity` as the hint. This option does not change server-side capacity or authorization.

```tsx
<MediasfuGeneric simulcastOff={true} roomCapacity={2} />
```
