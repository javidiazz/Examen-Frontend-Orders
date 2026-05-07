/* eslint-disable react/prop-types */
import React, { useEffect, useState } from 'react'
import { ScrollView, StyleSheet, View, Pressable } from 'react-native'
import { MaterialCommunityIcons } from '@expo/vector-icons'
import * as yup from 'yup'
import { Formik } from 'formik'
import { getById, update } from '../../api/OrderEndpoints'
import InputItem from '../../components/InputItem'
import TextRegular from '../../components/TextRegular'
import TextError from '../../components/TextError'
import * as GlobalStyles from '../../styles/GlobalStyles'
import { showMessage } from 'react-native-flash-message'

export default function EditOrderScreen ({ navigation, route }) {
  const [backendErrors, setBackendErrors] = useState([])
  const [order, setOrder] = useState({})
  const [initialOrderValues, setInitialOrderValues] = useState({
    address: '',
    price: ''
  })

  // Esquema de validación
  const validationSchema = yup.object().shape({
    address: yup
      .string()
      .max(255, 'Address too long')
      .required('Address is required'),
    price: yup
      .number()
      .required('Price is required')
      .moreThan(0, 'Price must be positive')
  })

  // Efecto para cargar los datos iniciales del pedido
  useEffect(() => {
    async function fetchOrder () {
      try {
        const fetchedOrder = await getById(route.params.orderId)
        setOrder(fetchedOrder)
        setInitialOrderValues({
          address: fetchedOrder.address,
          price: fetchedOrder.price.toString()
        })
      } catch (error) {
        showMessage({
          message: `There was an error while retrieving order details (id ${route.params.orderId}). ${error}`,
          type: 'danger',
          style: GlobalStyles.flashStyle,
          titleStyle: GlobalStyles.flashTextStyle
        })
      }
    }
    fetchOrder()
  }, [route.params.orderId])

  // Función para actualizar el pedido
  const updateOrder = async (values) => {
    setBackendErrors([])
    try {
      await update(order.id, values)
      showMessage({
        message: `Order ${order.id} updated successfully`,
        type: 'success',
        style: GlobalStyles.flashStyle,
        titleStyle: GlobalStyles.flashTextStyle
      })
      // Volvemos a la pantalla de pedidos pasando el ID del restaurante para refrescar
      navigation.navigate('OrdersScreen', {
        id: order.restaurantId,
        dirty: true
      })
    } catch (error) {
      setBackendErrors(error.errors || [error])
    }
  }

  return (
    <Formik
      enableReinitialize
      initialValues={initialOrderValues}
      validationSchema={validationSchema}
      onSubmit={updateOrder}
    >
      {({ handleSubmit }) => (
        <ScrollView>
          <View style={{ alignItems: 'center' }}>
            <View style={{ width: '60%', marginTop: 20 }}>
              
              <InputItem 
                name="address" 
                label="Address:" 
                placeholder="Order address"
              />
              
              <InputItem 
                name="price" 
                label="Price:" 
                keyboardType="numeric" 
                placeholder="Order price"
              />

              {/* Mapeo de errores del backend */}
              {backendErrors.length > 0 && backendErrors.map((error, index) => (
                <TextError key={index}>
                  {error.param} - {error.msg}
                </TextError>
              ))}

              <Pressable
                onPress={handleSubmit}
                style={({ pressed }) => [
                  {
                    backgroundColor: pressed
                      ? GlobalStyles.brandSuccessTap
                      : GlobalStyles.brandSuccess
                  },
                  styles.button
                ]}
              >
                <View style={[{ flex: 1, flexDirection: 'row', justifyContent: 'center' }]}>
                  <MaterialCommunityIcons name='content-save' color={'white'} size={20} />
                  <TextRegular textStyle={styles.text}>
                    Save
                  </TextRegular>
                </View>
              </Pressable>

            </View>
          </View>
        </ScrollView>
      )}
    </Formik>
  )
}

const styles = StyleSheet.create({
  button: {
    borderRadius: 8,
    height: 40,
    padding: 10,
    width: '100%',
    marginTop: 20,
    marginBottom: 20
  },
  text: {
    fontSize: 16,
    color: 'white',
    textAlign: 'center',
    marginLeft: 5
  }
})