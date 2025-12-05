// HomeScreen.tsx
import React, { useState } from 'react';
import {
  Alert,
  Button,
  Image,
  ImageBackground,
  StyleSheet,
  Text,
  TextInput,
  View,
  TouchableOpacity,
  ScrollView,
  Modal,
  useWindowDimensions,
} from 'react-native';

type Candidate = {
  id: string;
  name: string;
  slogan: string;
  program: string;
  image: any; // fallback image (local placeholder)
};

const candidates: Candidate[] = [
  {
    id: '01',
    name: 'Draco Malfoy',
    slogan: 'Ambisi, Ketertiban, Keunggulan',
    program: 'Membangun himpunan yang disiplin dan berprestasi: mentoring ala Prefect, klub duel untuk melatih keberanian, penguatan kompetisi akademik (House Cup), serta jaringan karier yang strategis bagi anggota.',
    image: require('../../assets/images/draco-malfoy.jpg.jpeg'),
  },
  {
    id: '02',
    name: 'Harry Potter',
    slogan: 'Keberanian, Kebersamaan, Keadilan',
    program: 'Menghadirkan himpunan inklusif dan hangat: ruang belajar lintas-house, pelatihan kepemimpinan ala Dumbledore’s Army, turnamen olahraga (Quidditch) antardivisi, program bakti sosial, dan bantuan studi berbasis kebutuhan.',
    image: require('../../assets/images/harry-potter.jpg.jpeg'),
  },
];

export default function HomeScreen() {
  const [name, setName] = useState('');
  const [nim, setNim] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [modalCandidateId, setModalCandidateId] = useState<string | null>(null);
  const [votersCount, setVotersCount] = useState<number>(0);
  const [toast, setToast] = useState<string | null>(null);
  const { height: screenH } = useWindowDimensions();

  const isNimValid = (value: string) => /^\d{12,15}$/.test(value);
  const canVote = Boolean(selectedId) && isNimValid(nim) && Boolean(name.trim());
  const HOGWARTS_BG = require('../../assets/images/hogwarts-crest.png');

  const handleVote = () => {
    if (!name.trim()) {
      Alert.alert('Peringatan', 'Silakan isi Nama terlebih dahulu.');
      return;
    }
    if (!nim.trim()) {
      Alert.alert('Peringatan', 'Silakan isi NIM terlebih dahulu.');
      return;
    }

    if (!isNimValid(nim)) {
      Alert.alert('Peringatan', 'Format NIM tidak valid. Gunakan 12–15 digit.');
      return;
    }

    if (!selectedId) {
      Alert.alert('Peringatan', 'Silakan pilih salah satu kandidat.');
      return;
    }

    const candidate = candidates.find(c => c.id === selectedId);

    if (!candidate) {
      Alert.alert('Error', 'Kandidat tidak ditemukan.');
      return;
    }

    Alert.alert(
      'Konfirmasi Vote',
      `Nama: ${name}\nNIM: ${nim}\nAnda memilih: ${candidate.name}\n\nTerima kasih, suara Anda telah direkam.`
    );

    setVotersCount(prev => prev + 1);
    setToast('Vote berhasil direkam');
    setTimeout(() => setToast(null), 2500);

    // reset jika mau
    // setNim('');
    // setSelectedId(null);
  };

  return (
    <ImageBackground source={HOGWARTS_BG} style={styles.bg} imageStyle={styles.bgImage}>
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Pemilihan Ketua Himpunan</Text>
      <Text style={styles.subtitle}>Sekolah Hogwarts � Periode 2025/2026</Text>
      <Text style={styles.counter}>Total pemilih sementara: {votersCount}</Text>

      <View style={styles.card}>
        <Text style={styles.label}>Masukkan Nama</Text>
        <TextInput
          style={styles.input}
          placeholder="Nama lengkap"
          value={name}
          onChangeText={setName}
        />

        <View style={{ height: 10 }} />
        <Text style={styles.label}>Masukkan NIM</Text>
        <TextInput
          style={styles.input}
          placeholder="24060123xxxxx"
          keyboardType="numeric"
          value={nim}
          onChangeText={setNim}
        />
        {!!nim && !isNimValid(nim) && (
          <Text style={styles.inputError}>NIM harus 12–15 digit angka.</Text>
        )}
      </View>

      <Text style={styles.sectionTitle}>Pilih Kandidat</Text>

      <View style={styles.candidateWrapper}>
        {candidates.map((candidate, idx) => (
          <TouchableOpacity
            key={candidate.id}
            style={[
              styles.candidateCard,
              idx === 0 ? styles.cardSlytherin : styles.cardGryffindor,
              selectedId === candidate.id && styles.candidateSelected,
            ]}
            onPress={() => setSelectedId(candidate.id)}
            activeOpacity={0.8}
          >
            <View style={[styles.houseRibbon, idx === 0 ? styles.ribbonSlytherin : styles.ribbonGryffindor]} />
            <View style={styles.photoWrapper}>
              <Image
                source={candidate.image}
                style={styles.photo}
                resizeMode="contain"
              />
            </View>
            <Text style={styles.candidateName}>
              {candidate.id}. {candidate.name} {idx === 0 ? '(Slytherin)' : '(Gryffindor)'}
            </Text>
            <Text style={styles.slogan}>&quot;{candidate.slogan}&quot;</Text>
            <Text style={styles.program}>{candidate.program}</Text>
            <View style={styles.radioOuter}>
              {selectedId === candidate.id && <View style={styles.radioInner} />}
            </View>
            <View style={styles.cardActions}>
              <Button title="Detail" onPress={() => setModalCandidateId(candidate.id)} />
            </View>
          </TouchableOpacity>
        ))}
      </View>

      <View style={styles.actionRow}>
        <View style={styles.actionItem}>
          <Button title="Reset Pilihan" color="#6b7280" onPress={() => { setName(''); setNim(''); setSelectedId(null); }} />
        </View>
        <View style={styles.actionItem}>
          <Button title="Kirim Suara" onPress={handleVote} disabled={!canVote} color={canVote ? '#7f0909' : undefined} />
        </View>
      </View>

      {/* Modal Detail Kandidat */}
      <Modal visible={!!modalCandidateId} transparent animationType="fade" onRequestClose={() => setModalCandidateId(null)}>
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            {(() => {
              const c = candidates.find(x => x.id === modalCandidateId);
              if (!c) return null;
              return (
                <ScrollView contentContainerStyle={styles.modalContent} showsVerticalScrollIndicator={false}>
                  <Image source={c.image} style={[styles.modalPhoto, { maxHeight: screenH * 0.55 }]} resizeMode="contain" />
                  <Text style={styles.modalName}>{c.name}</Text>
                  <Text style={styles.modalSlogan}>&quot;{c.slogan}&quot;</Text>
                  <Text style={styles.modalProgram}>{c.program}</Text>
                  <View style={{ height: 8 }} />
                  <Button title="Tutup" onPress={() => setModalCandidateId(null)} />
                </ScrollView>
              );
            })()}
          </View>
        </View>
      </Modal>

      {/* Simple Toast */}
      {toast && (
        <View style={styles.toast}>
          <Text style={styles.toastText}>{toast}</Text>
        </View>
      )}

    </ScrollView>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
    paddingBottom: 32,
    backgroundColor: 'transparent',
    gap: 12,
  },
  bg: {
    flex: 1,
    backgroundColor: '#0e0b16',
  },
  bgImage: {
    resizeMode: 'cover',
    opacity: 0.18,
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    textAlign: 'center',
    color: '#d4af37',
    letterSpacing: 0.5,
    fontFamily: 'serif',
  },
  subtitle: {
    fontSize: 14,
    color: '#b98c2d',
    textAlign: 'center',
    marginBottom: 8,
    fontFamily: 'serif',
  },
  counter: {
    textAlign: 'center',
    color: '#e5e7eb',
    marginBottom: 4,
  },
  card: {
    backgroundColor: '#f2e8cf',
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: '#b08968',
  },
  label: {
    fontSize: 14,
    marginBottom: 8,
    fontWeight: '700',
    color: '#3e2f1c',
    fontFamily: 'serif',
  },
  input: {
    borderWidth: 1,
    borderColor: '#b08968',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: '#fffaf0',
  },
  inputError: {
    color: '#b91c1c',
    marginTop: 6,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    marginTop: 8,
    color: '#d4af37',
    fontFamily: 'serif',
  },
  candidateWrapper: {
    gap: 12,
  },
  candidateCard: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    backgroundColor: '#f2e8cf',
    overflow: 'hidden',
  },
  cardSlytherin: { borderColor: '#2a623d' },
  cardGryffindor: { borderColor: '#7f0909' },
  candidateSelected: {
    borderColor: '#d4af37',
    shadowColor: '#000',
    shadowOpacity: 0.3,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },
    elevation: 3,
  },
  photo: {
    width: '100%',
    height: '100%',
    // RN Web nicety
    // @ts-ignore
    objectFit: 'contain',
  },
  photoWrapper: {
    width: '100%',
    aspectRatio: 736 / 883, // target 736x883, responsif terhadap lebar
    borderRadius: 10,
    marginBottom: 8,
    backgroundColor: '#e9e2d0',
    borderWidth: 1,
    borderColor: '#b08968',
    overflow: 'hidden',
  },
  candidateName: {
    fontSize: 16,
    fontWeight: '700',
    marginTop: 4,
    color: '#2b1d0e',
    fontFamily: 'serif',
  },
  slogan: {
    fontStyle: 'italic',
    color: '#5b4029',
    marginTop: 2,
    fontFamily: 'serif',
  },
  program: {
    color: '#3e2f1c',
    marginTop: 6,
    fontFamily: 'serif',
  },
  radioOuter: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#b08968',
    alignSelf: 'flex-end',
    marginTop: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  radioInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#d4af37',
  },
  houseRibbon: {
    height: 6,
    width: '110%',
    marginHorizontal: -12,
    marginTop: -12,
    marginBottom: 8,
  },
  ribbonSlytherin: { backgroundColor: '#2a623d' },
  ribbonGryffindor: { backgroundColor: '#7f0909' },
  cardActions: {
    marginTop: 8,
  },
  actionRow: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 12,
  },
  actionItem: {
    flex: 1,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  modalCard: {
    width: '92%',
    maxWidth: 640,
    maxHeight: '85%',
    borderRadius: 12,
    backgroundColor: '#f2e8cf',
    padding: 16,
    borderWidth: 1,
    borderColor: '#b08968',
  },
  modalPhoto: {
    width: '100%',
    aspectRatio: 736 / 883,
    borderRadius: 10,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#b08968',
    // @ts-ignore (for RN Web)
    objectFit: 'contain',
  },
  modalContent: {
    alignItems: 'stretch',
  },
  modalName: {
    fontSize: 18,
    fontWeight: '700',
    color: '#2b1d0e',
    marginBottom: 4,
    textAlign: 'center',
    fontFamily: 'serif',
  },
  modalSlogan: {
    fontStyle: 'italic',
    color: '#5b4029',
    marginBottom: 8,
    textAlign: 'center',
    fontFamily: 'serif',
  },
  modalProgram: {
    color: '#3e2f1c',
    marginBottom: 12,
    fontFamily: 'serif',
  },
  toast: {
    position: 'absolute',
    left: 16,
    right: 16,
    bottom: 24,
    backgroundColor: 'rgba(0,0,0,0.85)',
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 10,
  },
  toastText: {
    color: '#fff',
    textAlign: 'center',
  },
});





