import { AxiosError, AxiosHeaders, type InternalAxiosRequestConfig } from 'axios'
import { afterEach, expect, test } from 'vitest'
import { client } from '@/lib/http'
import { leaveApi } from './api'

const adapter = client.defaults.adapter

afterEach(() => {
  client.defaults.adapter = adapter
})

test('deleting a leave type in use fails with the message sent by the backend', async () => {
  const message = 'This leave type is in use and cannot be deleted'
  client.defaults.adapter = (config: InternalAxiosRequestConfig) =>
    Promise.reject(
      new AxiosError('Request failed with status code 409', AxiosError.ERR_BAD_REQUEST, config, null, {
        data: { statusCode: 409, message, path: '/leave-types/6', timestamp: '2027-01-02T00:00:00.000Z' },
        status: 409,
        statusText: 'Conflict',
        headers: new AxiosHeaders(),
        config,
      }),
    )
  await expect(leaveApi.removeType(6)).rejects.toMatchObject({ status: 409, message })
})
