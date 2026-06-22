import { tableValidationsMap } from '../constants/transition_map';

export class CommonUtils {
  public static getUniqueId = (prefix: string): string => {
    return `${prefix}-${Date.now()}`;
  };

  /**
   * Function to return response
   * @param {string} responseCode - Response code
   * @param {T} data - JSON array or json data to return client
   */
  public static createResponseBody<T>(responseCode: string, data: T) {
    return {
      responseCode,
      data,
    };
  }

  /**
   * Validates the state transition from previous status to new status for a given
   * dataType
   * @param dataType
   * @param prevStatus
   * @param newStatus
   * @returns
   */
  public static isValidStateTransition(
    dataType: string,
    prevStatus: string,
    newStatus: string,
  ): boolean {
    if (!tableValidationsMap[dataType]) return false;
    if (!tableValidationsMap[dataType][prevStatus]) return false;
    return tableValidationsMap[dataType][prevStatus].includes(newStatus);
  }
}
