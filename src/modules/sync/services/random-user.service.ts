import { Injectable, Logger } from '@nestjs/common';
import axios, { AxiosInstance } from 'axios';

export interface RandomUser {
  name: {
    first: string;
    last: string;
  };
  email: string;
  phone?: string;
  id?: {
    value?: string;
  };
}

export interface RandomUserResponse {
  results: Array<{
    name: {
      first: string;
      last: string;
    };
    email: string;
    phone?: string;
    id?: {
      value?: string;
    };
  }>;
}

@Injectable()
export class RandomUserService {
  private readonly logger = new Logger(RandomUserService.name);
  private readonly client: AxiosInstance;
  private readonly baseUrl = 'https://randomuser.me/api';

  constructor() {
    this.client = axios.create({
      baseURL: this.baseUrl,
      timeout: 10000,
    });
  }

  async fetchUsers(count: number = 10): Promise<RandomUser[]> {
    // Llama a la API pública de Random User y normaliza la respuesta
    try {
      const response = await this.client.get<RandomUserResponse>('/', {
        params: {
          results: count,
          inc: 'name,email,phone,id',
        },
      });

      return response.data.results.map((user) => ({
        name: {
          first: user.name.first,
          last: user.name.last,
        },
        email: user.email,
        phone: user.phone,
        id: user.id,
      }));
    } catch (error) {
      // En caso de fallo, registra y relanza para que el llamador decida
      this.logger.error('Error fetching users from Random User API:', error);
      throw error;
    }
  }
}
