import React, { JSX } from 'react';
import { TextInput, TextInputProps, View, StyleSheet } from 'react-native';
import AppText from './AppText'; // Nếu bạn có component AppText để hiển thị label

interface AppInputProps extends TextInputProps {
  label: string;
}

const AppInput = ({ label, style, ...rest }: AppInputProps): JSX.Element => {
  return (
    <View style={styles.container}>
      <AppText fontSize="medium">{label}</AppText>
      <TextInput
        {...rest}
        style={[styles.input, style]}
        placeholderTextColor="#B2BBCE"
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: 15,
  },
  input: {
    borderWidth: 1,
    borderColor: '#B2BBCE',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
  },
});

export default AppInput;
