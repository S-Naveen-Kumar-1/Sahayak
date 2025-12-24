import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Linking,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Modal,
} from 'react-native';
import Icon from 'react-native-vector-icons/Feather';
import { OUTLETS, TRANSPORTERS } from '../utils/MasterData';

const ISSUE_TYPES = [
  'Measurement / Quantity Issue',
  'Overcharging',
  'Rude Behavior by Staff',
  'Facilities Unavailable (Air / Water)',
  'Unauthorized Parking',
];

export default function GrievanceScreen() {
  const [form, setForm] = useState({
    transporterName: '',
    vehicleNo: '',
    outlet: '',
    issueType: '',
    description: '',
  });

  const [showVehicleSuggestions, setShowVehicleSuggestions] = useState(false);
  const [showOutletSuggestions, setShowOutletSuggestions] = useState(false);
  const [showIssueModal, setShowIssueModal] = useState(false);

  const selectedOutlet = OUTLETS.find(
    o => o.name.toLowerCase() === form.outlet.toLowerCase(),
  );

  const sendWhatsApp = () => {
    if (!form.vehicleNo || !form.outlet || !form.issueType) {
      Alert.alert('Missing info', 'Please fill required fields');
      return;
    }

    if (!selectedOutlet) {
      Alert.alert('Invalid Outlet', 'Please select outlet from list');
      return;
    }

    const message = `
🚛 Transporter Grievance

Vehicle No: ${form.vehicleNo}
Transporter: ${form.transporterName || '-'}
Outlet: ${form.outlet}
Issue: ${form.issueType}
Description: ${form.description || '-'}
Reported At: ${new Date().toLocaleString()}
`;

    Linking.openURL(
      `https://wa.me/${selectedOutlet.officerPhone}?text=${encodeURIComponent(
        message,
      )}`,
    );
  };

  return (
    <View style={styles.root}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={[styles.container, { paddingBottom: 160 }]}
          onScrollBeginDrag={() => {
            setShowVehicleSuggestions(false);
            setShowOutletSuggestions(false);
          }}
        >
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>
              <Icon name="truck" size={14} /> Vehicle Details
            </Text>

            <TextInput
              placeholder="Type Vehicle No (KA36...)"
              style={styles.input}
              value={form.vehicleNo}
              onChangeText={text => {
                setForm({ ...form, vehicleNo: text });
                setShowVehicleSuggestions(true);
              }}
              onFocus={() => setShowVehicleSuggestions(true)}
            />

            {showVehicleSuggestions && form.vehicleNo.length > 0 && (
              <View style={styles.suggestionBox}>
                {TRANSPORTERS.filter(t =>
                  t.vehicleNo
                    .toLowerCase()
                    .includes(form.vehicleNo.toLowerCase()),
                ).map(item => (
                  <TouchableOpacity
                    key={item.id}
                    style={styles.suggestionItem}
                    onPress={() => {
                      setForm({
                        ...form,
                        vehicleNo: item.vehicleNo,
                        transporterName: item.transporterName,
                      });
                      setShowVehicleSuggestions(false);
                    }}
                  >
                    <Text>
                      {item.vehicleNo} • {item.transporterName}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}

            {/* TRANSPORTER AUTO-FILLED */}
            <TextInput
              placeholder="Transporter Name"
              style={[styles.input, styles.disabledInput]}
              value={form.transporterName}
              editable={false}
            />
          </View>

          <View style={styles.cardAccent}>
            <Text style={styles.sectionTitle}>
              <Icon name="home" size={14} /> Select Outlet
            </Text>

            <TextInput
              placeholder="Type Outlet Name"
              style={styles.input}
              value={form.outlet}
              onChangeText={text => {
                setForm({ ...form, outlet: text });
                setShowOutletSuggestions(true);
              }}
              onFocus={() => setShowOutletSuggestions(true)}
            />

            {showOutletSuggestions && form.outlet.length > 0 && (
              <View style={styles.suggestionBox}>
                {OUTLETS.filter(o =>
                  o.name.toLowerCase().includes(form.outlet.toLowerCase()),
                ).map(item => (
                  <TouchableOpacity
                    key={item.id}
                    style={styles.suggestionItem}
                    onPress={() => {
                      setForm({ ...form, outlet: item.name });
                      setShowOutletSuggestions(false);
                    }}
                  >
                    <Text>{item.name}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}
          </View>

          <View style={styles.card}>
            <Text style={styles.sectionTitle}>
              <Icon name="alert-triangle" size={14} /> Grievance
            </Text>

            <TouchableOpacity
              style={styles.dropdown}
              onPress={() => setShowIssueModal(true)}
            >
              <Text
                style={[
                  styles.dropdownText,
                  !form.issueType && { color: '#999' },
                ]}
              >
                {form.issueType || 'Select Issue Type...'}
              </Text>
              <Icon name="chevron-down" size={18} />
            </TouchableOpacity>

            <TextInput
              placeholder="Describe the incident..."
              style={[styles.input, styles.textArea]}
              multiline
              value={form.description}
              onChangeText={t => setForm({ ...form, description: t })}
            />
          </View>
        </ScrollView>

        <View style={styles.bottomBar}>
          <TouchableOpacity style={styles.submit} onPress={sendWhatsApp}>
            <Icon name="send" size={18} color="#fff" />
            <Text style={styles.submitText}>Open WhatsApp Complaint</Text>
          </TouchableOpacity>
        </View>

        <Modal transparent visible={showIssueModal} animationType="fade">
          <TouchableOpacity
            style={styles.modalOverlay}
            onPress={() => setShowIssueModal(false)}
          >
            <View style={styles.modalBox}>
              {ISSUE_TYPES.map(type => (
                <TouchableOpacity
                  key={type}
                  style={styles.modalItem}
                  onPress={() => {
                    setForm({ ...form, issueType: type });
                    setShowIssueModal(false);
                  }}
                >
                  <Text style={styles.modalText}>{type}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </TouchableOpacity>
        </Modal>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#F5F6F8',
  },

  container: {
    padding: 12,
  },

  card: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 14,
    marginBottom: 14,
  },

  cardAccent: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 14,
    marginBottom: 14,
    borderLeftWidth: 4,
    borderLeftColor: '#FB923C',
  },

  sectionTitle: {
    fontSize: 15,
    fontWeight: '700',
    marginBottom: 12,
  },

  input: {
    backgroundColor: '#F1F3F6',
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
  },

  disabledInput: {
    backgroundColor: '#E5E7EB',
    color: '#555',
  },

  textArea: {
    height: 90,
    textAlignVertical: 'top',
  },

  dropdown: {
    backgroundColor: '#F1F3F6',
    borderRadius: 12,
    padding: 14,
    marginBottom: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },

  dropdownText: {
    fontSize: 14,
  },

  suggestionBox: {
    backgroundColor: '#fff',
    borderRadius: 12,
    marginBottom: 12,
    elevation: 4,
  },

  suggestionItem: {
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },

  bottomBar: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    padding: 12,
    backgroundColor: '#F5F6F8',
  },

  submit: {
    backgroundColor: '#4CAF50',
    borderRadius: 14,
    padding: 16,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },

  submitText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
    marginLeft: 8,
  },

  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.3)',
    justifyContent: 'center',
    padding: 24,
  },

  modalBox: {
    backgroundColor: '#E5E5E5',
    borderRadius: 16,
    padding: 12,
  },

  modalItem: {
    padding: 14,
  },

  modalText: {
    fontSize: 15,
  },
});
