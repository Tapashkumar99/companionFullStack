import {
  StyleSheet,
  Text,
  TextInput,
  View,
  TouchableOpacity,
  FlatList,
} from 'react-native';
import React, {useState} from 'react';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import {Color, FontFamily, FontSize} from '../GlobalStyles';
import {useForm} from 'react-hook-form';
import DateTimePicker from '@react-native-community/datetimepicker';
import DynamicTouchableOpacity from './DynamicTouchableOpacity';
import Ionicons from 'react-native-vector-icons/Ionicons';

const CustomInput = ({index, setValue, field, formFieldsLength}) => {
  const [showEnd, setShowEnd] = useState(false);
  const currentDate = new Date();
  const tenYearsLater = new Date();
  tenYearsLater.setFullYear(currentDate.getFullYear() + 10);
  const onChangeText = v => {
    setValue(field?.name, v);
  };
  const handleSelect = v => {
    setValue(field?.name, v);
  };

  const onselect = v => {
    setValue(field?.name, v);
  };

  const {
    control,
    handleSubmit,
    setError,
    formState: {errors},
  } = useForm();

  const handleClear = () => {
    onChangeText(''); // Clear the input value
  };

  const Tiles = ({value}) => {
    return (
      <TouchableOpacity
        className="justify-center py-1 pl-2 rounded-md my-2"
        style={[
          field?.value === value
            ? {backgroundColor: Color.primaryBlue}
            : {backgroundColor: Color.colorDimgray},
        ]}
        onPress={() => onselect(value)}>
        <Text
          className="text-xs"
          style={[
            field?.value === value
              ? {color: Color.white}
              : {color: Color.black},
            {fontFamily: FontFamily.poppinsRegular},
          ]}>
          {value}
        </Text>
      </TouchableOpacity>
    );
  };

  return (
    <View
      style={{
        display: 'flex',
        flexDirection: 'row',
        alignItems: 'flex-start',
        gap: 10,
      }}>
      {/* Icon Section */}
      <View style={{alignItems: 'center'}}>
        {field?.value ? (
          <MaterialCommunityIcons
            name="check-decagram"
            size={40}
            color={Color.primaryBlue}
          />
        ) : (
          <View>
            <View style={styles.iconPlaceholder}>
              <Text style={styles.iconText}>{index}</Text>
            </View>
          </View>
        )}
        {index !== formFieldsLength && field?.value && (
          <View
            style={{
              width: 2,
              backgroundColor: Color.primaryBlue,
              flex: 1,
            }}
          />
        )}
      </View>

      {/* Input Section */}
      <View style={styles.inputContainer}>
        <View
          style={{
            flex: 1,
            flexDirection: 'row',
            justifyContent: 'space-between',
          }}>
          <Text style={styles.subtitle}>{field?.label}</Text>
          {field?.value &&
            field?.name !== 'email' && ( // Show clear button only if there is text
              <TouchableOpacity
                onPress={handleClear}
                style={styles.clearButton}>
                <Ionicons name="close-circle" size={20} color="#888" />
              </TouchableOpacity>
            )}
        </View>

        {field?.type === 'text' && (
          <>
            <TextInput
              editable={field?.editable}
              multiline={field?.multiline}
              numberOfLines={field?.numberOfLines}
              maxLength={field?.maxLength}
              onChangeText={onChangeText}
              value={field?.value}
              style={styles.textInput}
            />

            {!field.isValid && (
              <Text style={styles.errors} className=" text-red-500 pl-4 py-2">
                {field?.error}
              </Text>
            )}
          </>
        )}

        {field?.type === 'toggleGroup' && (
          <>
            <View style={styles?.buttonContainer}>
              {field?.options?.map((option, index) => (
                <TouchableOpacity
                  key={index}
                  style={[
                    styles.button,
                    field?.value === option
                      ? styles.selectedButton
                      : styles.unselectedButton,
                  ]}
                  onPress={() => handleSelect(option)}>
                  <Text
                    style={{
                      ...styles.buttonText,
                      color:
                        field?.value === option ? Color.white : Color.black,
                    }}>
                    {option}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
            {!field.isValid && (
              <Text style={styles.errors} className=" text-red-500 pl-4 py-2">
                {field?.error}
              </Text>
            )}
          </>
        )}

        {field?.type === 'date' && (
          <>
            <DynamicTouchableOpacity
              onPress={() => setShowEnd(!showEnd)} // Toggle the calendar visibility
              style={{
                borderRadius: 10,
                overflow: 'hidden',
                marginBottom: 0,
              }}>
              <TextInput
                editable={field?.editable}
                multiline={field?.multiline}
                numberOfLines={field?.numberOfLines}
                maxLength={field?.maxLength}
                value={field?.value ? field?.value : `please select date`}
                style={styles.textInput}
              />
            </DynamicTouchableOpacity>
            {showEnd && (
              <DateTimePicker
                value={
                  field?.value
                    ? new Date(field?.value.split('/').reverse().join('-'))
                    : new Date() || new Date()
                } // Default to today if no value
                mode="date"
                themeVariant="light"
                // display="calendar"
                display={'inline'}
                maximumDate={tenYearsLater} // Prevent future dates
                onChange={(event, selectedDate) => {
                  setShowEnd(false); // Hide calendar after selection
                  if (selectedDate) {
                    setValue(
                      field?.name,
                      selectedDate.toISOString().split('T')[0],
                    ); // Set the selected date to the field value
                  }
                }}
              />
            )}
            {!field.isValid && (
              <Text style={styles.errors} className=" text-red-500 pl-4 py-2">
                {field?.error}
              </Text>
            )}
          </>
        )}

        {field?.type === 'dropdown' && (
          <>
            <TextInput
              editable={field?.editable}
              multiline={field?.multiline}
              numberOfLines={field?.numberOfLines}
              maxLength={field?.maxLength}
              onChangeText={onChangeText}
              value={field?.value}
              style={styles.textInput}
            />
            {!field.isValid && (
              <Text style={styles.errors} className="text-red-500 pl-4 py-2">
                {field?.error}
              </Text>
            )}
            {field.options.length > 0 && (
              <View style={styles.dropdownContainer}>
                {field.options.map((option, index) => (
                  <TouchableOpacity
                    key={index}
                    onPress={() => handleSelect(option)}
                    style={styles.option}>
                    <Text style={styles.optionText}>{option}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}
          </>
        )}

        {field?.type === 'multiSelect' && (
          <View style={styles?.buttonContainer}>
            {field?.options?.map((option, index) => (
              <TouchableOpacity
                key={index}
                style={[
                  styles.button,
                  field?.value.includes(option.value)
                    ? styles.selectedButton
                    : styles.unselectedButton,
                ]}
                onPress={() => handleSelect(option)}>
                <Text
                  style={{
                    ...styles.buttonText,
                    color: field?.value.includes(option.value)
                      ? Color.white
                      : Color.black,
                  }}>
                  {option}
                </Text>
              </TouchableOpacity>
            ))}
            {!field.isValid && (
              <Text style={styles.errors} className="text-red-500 pl-4 py-2">
                {field?.error}
              </Text>
            )}
          </View>
        )}

        {field?.type === 'number' && (
          <>
            <TextInput
              editable={field?.editable}
              keyboardType="numeric" // Set keyboard type to numeric
              maxLength={field?.maxLength} // Optional: limit the number of digits
              onChangeText={onChangeText} // Function to handle text change
              value={field?.value} // Current value of the input
              style={styles.textInput} // Style for the input
            />
            {!field.isValid && (
              <Text style={styles.errors} className="text-red-500 pl-4 py-2">
                {field?.error}
              </Text>
            )}
          </>
        )}
      </View>
    </View>
  );
};

export default CustomInput;

const styles = StyleSheet.create({
  iconPlaceholder: {
    borderWidth: 4,
    width: 40,
    height: 40,
    borderColor: Color.primaryBlue,
    borderRadius: 99,
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconText: {
    textAlign: 'center',
    fontFamily: FontFamily.poppinsMedium,
    fontSize: FontSize.fs_24,
    color: Color.primaryBlue,
  },
  inputContainer: {
    backgroundColor: Color.white,
    padding: 10,
    borderRadius: 14,
    flex: 1,
    marginBottom: 10,
    marginTop: 10,
    flex: 1,
  },
  subtitle: {
    fontSize: FontSize.fs_14,
    color: Color.black,
    fontFamily: FontFamily.poppinsRegular,
    marginLeft: 4,
    marginBottom: 4,
    width: '90%',
  },
  textInput: {
    padding: 10,
    paddingLeft: 10,
    borderRadius: 14,
    backgroundColor: Color.colorDimgray,
    fontSize: FontSize.fs_12,
    color: Color.black,
    fontFamily: FontFamily.poppinsRegular,
    width: '100%',
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  button: {
    flex: 1,
    padding: 10,
    borderRadius: 99,
    alignItems: 'center',
    marginHorizontal: 5,
  },
  selectedButton: {
    backgroundColor: '#007BFF', // Blue color for selected
  },
  unselectedButton: {
    backgroundColor: '#E0E0E0', // Grey color for unselected
  },
  buttonText: {
    fontSize: FontSize.fs_12,
    fontFamily: FontFamily.poppinsRegular,
  },
  dropdownContainer: {
    maxHeight: 200,
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 5,
    backgroundColor: '#fff',
    // position: 'absolute',
    zIndex: 1,
    width: '100%',
    marginTop: 6,
    // bottom: 0,
  },
  optionText: {
    padding: 10,
    color: '#000',
  },
});
