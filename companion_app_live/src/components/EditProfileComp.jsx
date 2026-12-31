import {
  FlatList,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  ToastAndroid,
} from 'react-native';
import React, {useEffect, useState} from 'react';
import FullWidthButton from './FullWidthButton';
import CustomInput from './CustomInput';
import NEWS_API from '../services/NewsService';
import {Color, FontFamily, FontSize} from '../GlobalStyles';
import {useDispatch, useSelector} from 'react-redux';
import {
  setEducationDetail,
  setEductor,
  setListOfInterest,
  setProfileDetails,
} from '../../redux/Reducers/ProfileSlice';
import {navigate} from '../services/NavigationService';
import {Routes} from '../Navigation/Routes';
import Profile_API from '../services/ProfileService';
import {setToken, setUserInfo} from '../../redux/Reducers/UserSlice';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {CombinedDegrees} from '../configs/Deegree';
import {DATA_API} from '../services/LocationService';
import {useToast} from './Providers/ToastProvider';
import TranslatedText from './TranslatedText';

const EditProfileComp = ({setPage, page}) => {
  const dispatch = useDispatch();
  const {userInfo, token} = useSelector(state => state.user);
  const userData = useSelector(state => state.userProfile);
  const [interestOptions, setInterestOptions] = useState([]);
  const [cities, setCities] = useState([]);
  const [colleges, setColleges] = useState([]);
  const degreeOptions = CombinedDegrees.map(degree => degree.label);
  const [interestFields, setInterestField] = useState(
    userData?.listOfInterest?.length
      ? userData?.listOfInterest
      : userInfo?.listOfInterest,
  );
  const {showToast} = useToast();

  // console.log('Here Is UserData', userData);
  // console.log('Here userInfo', userInfo);

  const [formFields, setFormFields] = useState([
    {
      label: 'Enter Your Full Name',
      name: 'name',
      value: userData.name || userInfo.name,
      type: 'text',
      editable: true,
      isValid: true,
      error: 'Please enter your full name',
    },
    {
      label: 'Enter Your Email',
      name: 'email',
      value: userInfo.email,
      type: 'text',
      editable: false,
      isValid: true,
      error: 'Please enter your email',
    },
    {
      label: 'Enter Your Contact Number',
      name: 'mobileNumber',
      value: userData?.mobileNumber || userInfo?.mobileNumber?.toString(),
      type: 'number',
      isValid: true,
      error: 'Please enter your contact number',
    },
    {
      label: 'Select Your Gender',
      name: 'gender',
      value: userData.gender || userInfo.gender,
      type: 'toggleGroup',
      options: ['Male', 'Female'],
      isValid: true,
      error: 'Please select your gender',
    },
    {
      label: 'Enter Your Date of Birth',
      name: 'dob',
      value: userData.dob || userInfo.dob,
      type: 'date',
      editable: false,
      isValid: true,
      error: 'Please enter your dob',
    },
    {
      label: 'Select Your Category',
      name: 'category',
      value: userData.category || userInfo.category,
      type: 'toggleGroup',
      options: ['SC/ST', 'OBC', 'General'],
      isValid: true,
      error: 'Please select category',
    },
    {
      label: 'Are you a college student or school students ?',
      name: 'studentBelongsTo',
      value: userData.studentBelongsTo || userInfo.studentBelongsTo,
      type: 'toggleGroup',
      options: ['School', 'College'],
      isValid: true,
      error: 'Please select category',
    },
  ]);
  // const [formData, setFormData] = useState({});

  const [schoolFields, setSchoolFields] = useState([
    {
      label: 'Enter Your School Name',
      name: 'schoolName',
      value: userData.schoolName || userInfo.schoolName,
      type: 'text',
      editable: true,
      isValid: true,
      error: 'Please enter your school name',
    },
    {
      label: 'In which class you are currently studying ?',
      name: 'studyingIn',
      value: userData.studyingIn || userInfo.studyingIn,
      type: 'toggleGroup',
      options: ['IX', 'X', 'XI', 'XII'],
      isValid: true,
      error: 'Please select your class',
    },
    {
      label: 'Enter Your School City',
      name: 'schoolCity',
      value: userData.schoolCity || userInfo.schoolCity,
      type: 'dropdown',
      options: [],
      editable: true,
      isValid: true,
      error: 'Please select your school city',
    },
  ]);

  const [collegeFields, setCollegeFields] = useState([
    {
      label: 'Enter Your College Name',
      name: 'collegeName',
      value: userData.collegeName || userInfo.collegeName,
      type: 'dropdown',
      options: [],
      editable: true,
      isValid: true,
      error: 'Please enter college name',
    },
    {
      label: 'Enter Your College City',
      name: 'collegeCity',
      value: userData.collegeCity || userInfo.collegeCity,
      type: 'dropdown',
      options: [],
      editable: true,
      isValid: true,
      error: 'Please select your college city',
    },
    {
      label: 'Enter Your Degree',
      name: 'degreeName',
      value: userData.degreeName || userInfo.degreeName,
      type: 'dropdown',
      options: [],
      editable: true,
      isValid: true,
      error: 'Please select your degree',
    },
    {
      label: 'Current / Expected Passing Year',
      name: 'completionYear',
      value: userData.completionYear || userInfo.completionYear,
      type: 'date',
      editable: false,
      isValid: true,
      error: 'Please enter current / expected passing year',
    },
  ]);

  const [educatorForm, setEducatorForm] = useState([
    {
      label: 'Enter Your Full Name',
      name: 'name',
      value: userData.name || userInfo.name,
      type: 'text',
      editable: true,
      isValid: true,
      error: 'Please enter full name',
    },
    {
      label: 'Enter Your Email',
      name: 'email',
      value: userInfo.email,
      type: 'text',
      editable: false,
      isValid: true,
      error: 'Please enter email',
    },
    {
      label: 'Enter Your Contact Number',
      name: 'mobileNumber',
      value: userData?.mobileNumber || userInfo?.mobileNumber?.toString(),
      type: 'number',
      isValid: true,
      error: 'Please enter contact number',
    },
    {
      label: 'Select Your Gender',
      name: 'gender',
      value: userData.gender || userInfo?.gender,
      type: 'toggleGroup',
      options: ['Male', 'Female'],
      isValid: true,
      error: 'Please enter gender',
    },
    {
      label: 'Enter Your Institute Name',
      name: 'eduCollegeName',
      value: userData?.eduCollegeName || userInfo?.eduCollegeName,
      type: 'dropdown',
      options: [],
      editable: true,
      isValid: true,
      error: 'Please enter your Institute name',
    },
    {
      label: 'Enter Your Institute City',
      name: 'eduCollegeCity',
      value: userData?.eduCollegeCity || userInfo?.eduCollegeCity,
      type: 'dropdown',
      options: [],
      editable: true,
      isValid: true,
      error: 'Please select your Institute city',
    },
  ]);

  const validateForm = () => {
    let isValid = true;
    let formData = {};
    // Validate common form fields
    const updatedFormFields = formFields.map(field => {
      if (!field.value || field.value === '') {
        isValid = false;
        return {...field, isValid: false};
      }
      if (field.name === 'mobileNumber' && field.value.length !== 10) {
        isValid = false;
        return {
          ...field,
          isValid: false,
          error: 'Please check your mobile number.',
        };
      }
      formData[field.name] = field.value;
      return {...field, isValid: true};
    });

    // Update common form fields state
    // console.log('Here is form data', formData);

    setFormFields(updatedFormFields);
    dispatch(setProfileDetails(formData));
    // console.log('formData ********', formData);

    return isValid;
  };

  const validateEducationForm = () => {
    let isValid = true;
    let formData = {};
    // Validate common form fields
    if (formFields[6].value == 'School') {
      let updatedFormFields = schoolFields.map(field => {
        if (!field.value || field.value === '') {
          isValid = false;
          return {...field, isValid: false};
        }
        formData[field.name] = field.value;
        return {...field, isValid: true};
      });

      // Update common form fields state
      setSchoolFields(updatedFormFields);
      dispatch(setEducationDetail(formData));
      // console.log('formData ********', formData);
    } else if (formFields[6].value == 'College') {
      let updatedFormFields = collegeFields.map(field => {
        if (!field.value || field.value === '') {
          isValid = false;
          return {...field, isValid: false};
        }
        formData[field.name] = field.value;
        return {...field, isValid: true};
      });

      // Update common form fields state
      setCollegeFields(updatedFormFields);
      dispatch(setEducationDetail(formData));
      // console.log('formData ********', formData);
    }

    return isValid;
  };

  const getAllInterests = async () => {
    let tagPage = 1;
    let hasMore = true;
    while (hasMore) {
      const res = await NEWS_API.getTags(token, tagPage);
      if (res.status === 200) {
        if (res.data.length < 10) {
          hasMore = false;
        }
        setInterestOptions(prev => [...prev, ...res.data]);
        tagPage += 1;
      }
    }
  };

  const fetchCities = async () => {
    try {
      const res = await DATA_API.GetIndiaCities();
      if (res && res.data) {
        const cities = res.data?.map(city => city.name);
        setCities(cities);
      }
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    getAllInterests();
    fetchCities();
  }, []);

  // Function to handle input change
  const onChange = (name, value) => {
    setFormFields(prevFields =>
      prevFields.map(field =>
        field.name === name ? {...field, value, isValid: value !== ''} : field,
      ),
    );
  };

  // for school data change
  const onSchoolChange = (name, value) => {
    setSchoolFields(prevFields =>
      prevFields.map(field =>
        field.name === name ? {...field, value, isValid: value !== ''} : field,
      ),
    );
  };

  // for school data change
  const onCollegeChange = (name, value) => {
    setCollegeFields(prevFields =>
      prevFields.map(field =>
        field.name === name ? {...field, value, isValid: value !== ''} : field,
      ),
    );
  };

  const onEducatorChange = (name, value) => {
    setEducatorForm(prevFields =>
      prevFields.map(field =>
        field.name === name ? {...field, value, isValid: value !== ''} : field,
      ),
    );
  };

  const handleSelect = ele => {
    if (interestFields.includes(ele._id)) {
      const updatedOptions = interestFields.filter(item => item != ele._id);
      setInterestField(prev => updatedOptions);
    } else if (!interestFields.includes(ele._id)) {
      setInterestField(prev => [...prev, ele._id]);
    }
  };

  const submitData = async (loginType, formData) => {
    try {
      let data = {...userData};
      data['listOfInterest'] = interestFields;
      if (loginType && loginType === 'educator') {
        data = formData;
      }
      const res = await Profile_API.updateProfile(userInfo._id, data, token);
      // console.log('submitted Data', data);

      if (res.status === 200) {
        dispatch(setToken(res.data.token));
        // console.log('here is response', res.data);

        dispatch(setUserInfo(res.data));
        await AsyncStorage.setItem('user-token', res.data.token);
        await AsyncStorage.setItem('user-detail', JSON.stringify(res.data));
        navigate('BottomTab');
      }
    } catch (error) {
      console.log(error);

      // ToastAndroid.showWithGravity(
      //   'Something went wrong',
      //   ToastAndroid.SHORT,
      //   ToastAndroid.CENTER,
      // );
      showToast('Something went wrong', 'error');
    }
  };

  const validateInterest = () => {
    let isValid = false;
    if (interestFields.length < 3) {
      // ToastAndroid.showWithGravity(
      //   'Please select at least 3 interests',
      //   ToastAndroid.SHORT,
      //   ToastAndroid.CENTER,
      // );
      showToast('Please select at least 3 interests', 'error');
      return false;
    } else {
      dispatch(setListOfInterest(interestFields));
      isValid = true;
    }

    return isValid;
  };

  const validateEducator = () => {
    let isValid = true;
    let formData = {};
    let updatedFormFields = educatorForm.map(field => {
      if (!field.value || field.value === '') {
        isValid = false;
        return {...field, isValid: false};
      }
      if (field.name === 'mobileNumber' && field.value.length !== 10) {
        isValid = false;
        return {
          ...field,
          isValid: false,
          error: 'Please check your mobile number.',
        };
      }
      formData[field.name] = field.value;
      return {...field, isValid: true};
    });

    // Update common form fields state
    setEducatorForm(updatedFormFields);
    dispatch(setEductor(formData));
    return {isValid, formData};
  };

  useEffect(() => {
    const filterOption = cities
      ?.filter(option => {
        // Assuming each option has a property `name` to match against the search input
        return option
          .toLowerCase()
          .startsWith(schoolFields[2].value?.toLowerCase());
      })
      .slice(0, 5);
    setSchoolFields(prevFields =>
      prevFields.map(field =>
        field.name === 'schoolCity' ? {...field, options: filterOption} : field,
      ),
    );
  }, [schoolFields[2].value]);

  useEffect(() => {
    const filterOption = colleges
      ?.filter(option => {
        // Assuming each option has a property `name` to match against the search input
        return option
          ?.toLowerCase()
          .startsWith(collegeFields[0].value?.toLowerCase());
      })
      .slice(0, 5);

    setCollegeFields(prevFields =>
      prevFields.map(field =>
        field.name === 'collegeName'
          ? {...field, options: filterOption}
          : field,
      ),
    );
  }, [collegeFields[0].value]);

  useEffect(() => {
    const filterOption = cities
      .filter(option => {
        // Assuming each option has a property `name` to match against the search input
        return option
          ?.toLowerCase()
          .startsWith(collegeFields[1].value?.toLowerCase());
      })
      .slice(0, 5);

    setCollegeFields(prevFields =>
      prevFields.map(field =>
        field.name === 'collegeCity'
          ? {...field, options: filterOption}
          : field,
      ),
    );
  }, [collegeFields[1].value]);

  useEffect(() => {
    const filterOption = degreeOptions
      .filter(option => {
        // Assuming each option has a property `name` to match against the search input
        return option
          ?.toLowerCase()
          .startsWith(collegeFields[2].value?.toLowerCase());
      })
      .slice(0, 5);

    setCollegeFields(prevFields =>
      prevFields.map(field =>
        field.name === 'degreeName' ? {...field, options: filterOption} : field,
      ),
    );
  }, [collegeFields[2].value]);

  useEffect(() => {
    const filterOption = cities
      .filter(option => {
        // Assuming each option has a property `name` to match against the search input
        return option
          ?.toLowerCase()
          .startsWith(educatorForm[5].value?.toLowerCase());
      })
      .slice(0, 5);

    setEducatorForm(prevFields =>
      prevFields.map(field =>
        field.name === 'eduCollegeCity'
          ? {...field, options: filterOption}
          : field,
      ),
    );
  }, [educatorForm[5].value]);

  if (userInfo?.loginType === 'Student') {
    return (
      <View style={{flex: 1}}>
        {page === 1 && (
          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{
              flexGrow: 1,
              paddingBottom: 20,
              marginTop: 20,
            }}>
            {formFields.map((item, index) => (
              <CustomInput
                key={index} // Use index as key
                index={index + 1}
                setValue={onChange}
                field={item}
                formFieldsLength={formFields?.length}
              />
            ))}
          </ScrollView>
        )}
        {page === 2 && (
          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{
              flexGrow: 1,
              marginBottom: 20,
              marginTop: 20,
            }}>
            {formFields[6].value === 'School' &&
              schoolFields.map((item, index) => (
                <CustomInput
                  key={index} // Use index as key
                  index={index + 1}
                  setValue={onSchoolChange}
                  field={item}
                  formFieldsLength={schoolFields?.length}
                />
              ))}

            {formFields[6].value === 'College' &&
              collegeFields.map((item, index) => (
                <CustomInput
                  key={index} // Use index as key
                  index={index + 1}
                  setValue={onCollegeChange}
                  field={item}
                  formFieldsLength={collegeFields?.length}
                />
              ))}
          </ScrollView>
        )}
        {page === 3 && (
          <View style={{flex: 1}}>
            <View style={[styles.inputContainer]}>
              <ScrollView contentContainerStyle={{gap: 8}}>
                {interestOptions.map((item, index) => (
                  <TouchableOpacity
                    key={index} // Use index as key
                    style={[
                      styles.button,
                      interestFields.includes(item._id)
                        ? styles.selectedButton
                        : styles.unselectedButton,
                    ]}
                    onPress={() => handleSelect(item)}>
                    <TranslatedText
                      style={{
                        ...styles.buttonText,
                        color: interestFields.includes(item._id)
                          ? Color.white
                          : Color.black,
                      }}
                      text={item.label}></TranslatedText>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>
          </View>
        )}

        <FullWidthButton
          title={page === 3 ? 'SUBMIT' : 'NEXT'}
          onPress={() => {
            if (page === 1 && validateForm()) {
              setPage(2);
            } else if (page === 2 && validateEducationForm()) {
              setPage(3);
            } else if (page === 3 && validateInterest()) {
              submitData();
            }
          }}
        />
      </View>
    );
  } else if (userInfo?.loginType == 'Educator') {
    return (
      <View style={{flex: 1}}>
        <ScrollView
          contentContainerStyle={{paddingBottom: 20}}
          showsVerticalScrollIndicator={false}>
          {educatorForm.map((item, index) => (
            <CustomInput
              key={index + 1}
              index={index + 1}
              setValue={onEducatorChange}
              field={item}
              formFieldsLength={educatorForm?.length}
            />
          ))}
        </ScrollView>
        <FullWidthButton
          title={'SUBMIT'}
          onPress={async () => {
            const {isValid, formData} = validateEducator();
            if (isValid) {
              await submitData('educator', formData);
            }
          }}
        />
      </View>
    );
  }
};

export default EditProfileComp;

const styles = StyleSheet.create({
  inputContainer: {
    backgroundColor: Color.white,
    padding: 10,
    borderRadius: 14,
    flex: 1,
    marginVertical: 12,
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
});
