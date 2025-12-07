import { STATUS_CODES } from '../constants/appMessages';

interface ResponseData {
  status: string;
  message: string;
  timestamp: string;
  data?: any;
  errors?: any;
}

interface ResponseResult {
  statusCode: number;
  response: ResponseData;
}

class ResponseDTO {
  constructor(
    public status: string,
    public message: string,
    public timestamp: string,
    public data?: any,
    public errors?: any
  ) {}

  static success(message: string, data: any = null, statusCode: number = STATUS_CODES.SUCCESS): ResponseResult {
    const dto = new ResponseDTO('success', message, new Date().toISOString(), data, undefined);
    return {
      statusCode,
      response: {
        status: dto.status,
        message: dto.message,
        timestamp: dto.timestamp,
        ...(dto.data !== undefined && { data: dto.data })
      }
    };
  }

  static created(message: string, data: any = null): ResponseResult {
    const dto = new ResponseDTO('success', message, new Date().toISOString(), data, undefined);
    return {
      statusCode: STATUS_CODES.CREATED,
      response: {
        status: dto.status,
        message: dto.message,
        timestamp: dto.timestamp,
        ...(dto.data !== undefined && { data: dto.data })
      }
    };
  }

  static error(message: string, errors: any = null, statusCode: number = STATUS_CODES.BAD_REQUEST): ResponseResult {
    const dto = new ResponseDTO('error', message, new Date().toISOString(), undefined, errors);
    return {
      statusCode,
      response: {
        status: dto.status,
        message: dto.message,
        timestamp: dto.timestamp,
        ...(dto.errors !== undefined && { errors: dto.errors })
      }
    };
  }

  static notFound(message: string): ResponseResult {
    const dto = new ResponseDTO('error', message, new Date().toISOString());
    return {
      statusCode: STATUS_CODES.NOT_FOUND,
      response: {
        status: dto.status,
        message: dto.message,
        timestamp: dto.timestamp
      }
    };
  }

  static serverError(message: string): ResponseResult {
    const dto = new ResponseDTO('error', message, new Date().toISOString());
    return {
      statusCode: STATUS_CODES.INTERNAL_SERVER_ERROR,
      response: {
        status: dto.status,
        message: dto.message,
        timestamp: dto.timestamp
      }
    };
  }
}

export default ResponseDTO;

