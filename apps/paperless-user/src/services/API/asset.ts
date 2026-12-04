import type { APIResponse } from "@workspace/types/api"
import { api } from "../api"

class AssetService {
  async getAssetList(): Promise<APIResponse<any>> {
    const res = await api.get("/asset-management/assets")
    return res.data
  }

  async getCategoryList() {
    const res = await api.get("/asset-management/categories/options")
    return res.data
  }

  async getSubCategoryList(categoryId: string) {
    const res = await api.get(
      `/asset-management/categories/${categoryId}/subcategories/options`
    )
    return res.data
  }

  async getLocationList() {
    const res = await api.get("/asset-management/locations/options")
    return res.data
  }

  async getSubLocationList(locationId: string) {
    const res = await api.get(
      `/asset-management/locations/${locationId}/sublocations/options`
    )
    return res.data
  }

  async getVendorList() {
    const res = await api.get(`/asset-management/vendors`)
    return res.data
  }
}

export default new AssetService()
