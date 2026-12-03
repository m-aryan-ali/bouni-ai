import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, radius } from '../theme';
import { Target } from './ui';

function AppIcon({ id, hl, icon, name, tint }: { id: string; hl: string; icon: keyof typeof Ionicons.glyphMap; name: string; tint: string }) {
  return (
    <Target active={hl === id} style={styles.appIconWrap}>
      <View style={[styles.appIcon, { backgroundColor: tint }]}>
        <Ionicons name={icon} size={22} color="#fff" />
      </View>
      <Text style={styles.appName}>{name}</Text>
    </Target>
  );
}

function Bar({ w, light }: { w: string; light?: boolean }) {
  return <View style={[styles.bar, { width: w as any, backgroundColor: light ? 'rgba(255,255,255,0.28)' : 'rgba(255,255,255,0.14)' }]} />;
}

function ChatRow({ id, hl, name, last, tint, icon }: { id: string; hl: string; name: string; last: string; tint: string; icon: keyof typeof Ionicons.glyphMap }) {
  return (
    <Target active={hl === id} style={styles.rowWrap}>
      <View style={styles.row}>
        <View style={[styles.avatar, { backgroundColor: tint }]}>
          <Ionicons name={icon} size={16} color="#fff" />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.rowName}>{name}</Text>
          <Text style={styles.rowLast} numberOfLines={1}>{last}</Text>
        </View>
        <Text style={styles.rowTime}>9:41</Text>
      </View>
    </Target>
  );
}

export function PhoneMock({ scene, highlight }: { scene: string; highlight?: string }) {
  const hl = highlight ?? '';
  return (
    <View style={styles.frame}>
      <View style={styles.notch} />
      <View style={styles.statusBar}>
        <Text style={styles.statusText}>9:41</Text>
        <View style={{ flexDirection: 'row', gap: 4 }}>
          <Ionicons name="wifi" size={11} color="#fff" />
          <Ionicons name="battery-full" size={11} color="#fff" />
        </View>
      </View>
      <View style={styles.screen}>{renderScene(scene, hl)}</View>
      <View style={styles.homeBar} />
    </View>
  );
}

function renderScene(scene: string, hl: string) {
  switch (scene) {
    case 'home':
      return (
        <View style={styles.scene}>
          <View style={styles.iconGrid}>
            <AppIcon id="netflix" hl={hl} icon="play" name="Netflix" tint="#E50914" />
            <AppIcon id="whatsapp" hl={hl} icon="logo-whatsapp" name="WhatsApp" tint="#25D366" />
            <AppIcon id="youtube" hl={hl} icon="logo-youtube" name="YouTube" tint="#FF0000" />
            <AppIcon id="gmail" hl={hl} icon="mail" name="Gmail" tint="#EA4335" />
            <AppIcon id="camera" hl={hl} icon="camera" name="Camera" tint="#5B6478" />
            <AppIcon id="gallery" hl={hl} icon="images" name="Gallery" tint="#8B5CF6" />
          </View>
        </View>
      );
    case 'netflix':
    case 'netflix-search':
      return (
        <View style={styles.scene}>
          <View style={styles.appHeader}>
            <Text style={styles.appTitle}>NETFLIX</Text>
            <Target active={hl === 'search'}>
              <Ionicons name="search" size={18} color="#fff" />
            </Target>
          </View>
          {scene === 'netflix-search' || hl === 'input' ? (
            <Target active={hl === 'input'} style={{ marginHorizontal: 12, marginTop: 8 }}>
              <View style={styles.inputBox}>
                <Ionicons name="search" size={13} color={colors.textDim} />
                <Text style={styles.inputText}>Interstellar|</Text>
              </View>
            </Target>
          ) : null}
          <View style={{ paddingHorizontal: 12, marginTop: 12, gap: 8 }}>
            <Bar w="70%" />
            <Bar w="90%" light />
            <Bar w="60%" />
          </View>
        </View>
      );
    case 'netflix-results':
      return (
        <View style={styles.scene}>
          <View style={styles.appHeader}>
            <Text style={styles.appTitle}>Results</Text>
          </View>
          <Target active={hl === 'result'} style={{ margin: 12 }}>
            <View style={styles.poster}>
              <Ionicons name="planet" size={26} color="#9BD1FF" />
              <Text style={styles.posterTitle}>Interstellar</Text>
              <Text style={styles.posterSub}>2014 · 2h 49m</Text>
            </View>
          </Target>
        </View>
      );
    case 'whatsapp':
      return (
        <View style={styles.scene}>
          <View style={[styles.appHeader, { backgroundColor: '#075E54' }]}>
            <Text style={styles.appTitle}>WhatsApp</Text>
            <View style={{ flexDirection: 'row', gap: 10 }}>
              <Target active={hl === 'videocall'}>
                <Ionicons name="videocam" size={16} color="#fff" />
              </Target>
              <Target active={hl === 'callbtn'}>
                <Ionicons name="call" size={16} color="#fff" />
              </Target>
            </View>
          </View>
          <View style={{ gap: 6, paddingTop: 6 }}>
            <ChatRow id="ammi" hl={hl} name="Ammi" last="Beta, khana kha liya?" tint="#E8734A" icon="heart" />
            <ChatRow id="zara" hl={hl} name="Zara (poti)" last="Dadi! Video call karein na" tint="#7AA2FF" icon="sparkles" />
            <ChatRow id="bilal" hl={hl} name="Bilal" last="Kal milte hain" tint="#34D399" icon="person" />
          </View>
        </View>
      );
    case 'whatsapp-chat':
    case 'whatsapp-sent':
      return (
        <View style={styles.scene}>
          <View style={[styles.appHeader, { backgroundColor: '#075E54' }]}>
            <Text style={styles.appTitle}>Ammi</Text>
          </View>
          <View style={{ flex: 1, paddingHorizontal: 10, paddingTop: 8, gap: 6 }}>
            <View style={styles.bubbleIn}>
              <Text style={styles.bubbleText}>Beta, khana kha liya?</Text>
            </View>
            {scene === 'whatsapp-sent' || hl === 'sentmsg' ? (
              <Target active={hl === 'sentmsg'}>
                <View style={styles.bubbleOut}>
                  <Text style={styles.bubbleText}>assalam o alaikum</Text>
                  <Ionicons name="checkmark-done" size={12} color="#53BDEB" />
                </View>
              </Target>
            ) : null}
          </View>
          <View style={styles.composerRow}>
            <Target active={hl === 'composer'} style={{ flex: 1 }}>
              <View style={styles.inputBox}>
                <Text style={styles.inputText}>Message</Text>
              </View>
            </Target>
            <Target active={hl === 'mic'}>
              <View style={styles.micBtn}>
                <Ionicons name="mic" size={16} color="#fff" />
              </View>
            </Target>
            <Target active={hl === 'send'}>
              <View style={[styles.micBtn, { backgroundColor: '#25D366' }]}>
                <Ionicons name="send" size={16} color="#fff" />
              </View>
            </Target>
          </View>
        </View>
      );
    case 'youtube':
      return (
        <View style={styles.scene}>
          <Target active={hl === 'search'} style={{ margin: 10 }}>
            <View style={styles.inputBox}>
              <Ionicons name="search" size={13} color={colors.textDim} />
              <Text style={styles.inputText}>naats</Text>
            </View>
          </Target>
          <View style={{ paddingHorizontal: 12, gap: 8 }}>
            <Bar w="80%" />
            <Bar w="55%" />
          </View>
        </View>
      );
    case 'youtube-results':
      return (
        <View style={styles.scene}>
          <Target active={hl === 'video'} style={{ margin: 10 }}>
            <View style={styles.videoRow}>
              <View style={styles.thumb}>
                <Ionicons name="musical-note" size={20} color="#FFC46B" />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.rowName}>Best Naats Collection</Text>
                <Text style={styles.rowLast}>1.2M views</Text>
              </View>
            </View>
          </Target>
        </View>
      );
    case 'youtube-playing':
      return (
        <View style={styles.scene}>
          <View style={styles.player}>
            <Ionicons name="musical-note" size={30} color="#FFC46B" />
            <Text style={styles.posterTitle}>Naat playing…</Text>
            <Ionicons name="pause-circle" size={26} color="#fff" />
          </View>
        </View>
      );
    case 'gmail-compose':
      return (
        <View style={styles.scene}>
          <View style={styles.appHeader}>
            <Text style={styles.appTitle}>New message</Text>
            <Target active={hl === 'paperclip'}>
              <Ionicons name="attach" size={16} color="#fff" />
            </Target>
          </View>
          <View style={{ paddingHorizontal: 12, paddingTop: 8, gap: 8 }}>
            <Target active={hl === 'to'}>
              <View style={styles.inputBox}>
                <Text style={styles.inputText}>To: bhai@example.com</Text>
              </View>
            </Target>
            <Target active={hl === 'file'}>
              <View style={[styles.inputBox, { borderColor: colors.borderStrong }]}>
                <Ionicons name="document" size={13} color={colors.blue} />
                <Text style={styles.inputText}>report.pdf</Text>
              </View>
            </Target>
            <Bar w="85%" />
            <Bar w="65%" />
          </View>
          <Target active={hl === 'compose'} style={{ position: 'absolute', right: 12, bottom: 12 }}>
            <View style={[styles.micBtn, { backgroundColor: '#EA4335', width: 40, height: 40 }]}>
              <Ionicons name="create" size={18} color="#fff" />
            </View>
          </Target>
        </View>
      );
    default:
      return <View style={styles.scene} />;
  }
}

const styles = StyleSheet.create({
  frame: {
    backgroundColor: '#05070F',
    borderRadius: 28,
    borderWidth: 3,
    borderColor: '#2A3050',
    overflow: 'hidden',
    aspectRatio: 0.52,
    alignSelf: 'center',
    width: '78%',
  },
  notch: {
    alignSelf: 'center',
    width: 70,
    height: 14,
    borderBottomLeftRadius: 10,
    borderBottomRightRadius: 10,
    backgroundColor: '#2A3050',
  },
  statusBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingTop: 4,
  },
  statusText: { color: '#fff', fontSize: 9, fontWeight: '700' },
  screen: { flex: 1, backgroundColor: '#0D1122' },
  homeBar: {
    alignSelf: 'center',
    width: 70,
    height: 4,
    borderRadius: 2,
    backgroundColor: 'rgba(255,255,255,0.4)',
    marginVertical: 5,
  },
  scene: { flex: 1 },
  iconGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 14,
    paddingTop: 14,
    gap: 12,
  },
  appIconWrap: { width: 52, alignItems: 'center' },
  appIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  appName: { color: '#CBD2EE', fontSize: 8, marginTop: 3, textAlign: 'center' },
  appHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: '#141A33',
  },
  appTitle: { color: '#fff', fontWeight: '800', fontSize: 12 },
  bar: { height: 10, borderRadius: 5 },
  rowWrap: { marginHorizontal: 8 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 7,
    paddingHorizontal: 6,
    borderRadius: 10,
    backgroundColor: 'rgba(255,255,255,0.04)',
  },
  avatar: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowName: { color: '#fff', fontSize: 11, fontWeight: '700' },
  rowLast: { color: colors.textDim, fontSize: 9 },
  rowTime: { color: colors.textFaint, fontSize: 8 },
  inputBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(255,255,255,0.07)',
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderWidth: 1,
    borderColor: colors.border,
  },
  inputText: { color: '#fff', fontSize: 10 },
  poster: {
    backgroundColor: '#101A33',
    borderRadius: 14,
    padding: 16,
    alignItems: 'center',
    gap: 4,
    borderWidth: 1,
    borderColor: colors.border,
  },
  posterTitle: { color: '#fff', fontWeight: '800', fontSize: 13 },
  posterSub: { color: colors.textDim, fontSize: 9 },
  bubbleIn: {
    alignSelf: 'flex-start',
    backgroundColor: '#1F2A44',
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 6,
    maxWidth: '80%',
  },
  bubbleOut: {
    alignSelf: 'flex-end',
    backgroundColor: '#005C4B',
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 6,
    maxWidth: '80%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  bubbleText: { color: '#fff', fontSize: 10 },
  composerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 8,
    paddingBottom: 8,
  },
  micBtn: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#25D366',
    alignItems: 'center',
    justifyContent: 'center',
  },
  videoRow: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: 12,
    padding: 8,
  },
  thumb: {
    width: 64,
    height: 40,
    borderRadius: 8,
    backgroundColor: '#1F2A44',
    alignItems: 'center',
    justifyContent: 'center',
  },
  player: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
});
