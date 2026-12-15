import React, { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { getMedicine, updateMedicine } from "../../../Redux/ActionCreators/MedicineActionCreators";
import { getMedicineCategory } from "../../../Redux/ActionCreators/MedicineCategoryActionCreators";
import { getManufacturer } from "../../../Redux/ActionCreators/ManufacturerActionCreators";

export default function UpdateMedicine() {
  const { _id } = useParams();
  const [data, setData] = useState({
    name: "",
    medicineCategory: "",
    manufacturer: "",
    description: "",
    basePrice: "",
    discount: "0",
    finalPrice: "",
    stockQuantity: "",
    expireDate: "",
    active: true,
    oldPics: [],
  });

  const [pics, setPics] = useState([]);
  const [previews, setPreviews] = useState([]);
  const [error, setError] = useState({});
  const [show, setShow] = useState(false);

  const navigate = useNavigate();
  const dispatch = useDispatch();

  const MedicineStateData = useSelector((state) => state.MedicineStateData);
  const MedicineCategoryStateData = useSelector((state) => state.MedicineCategoryStateData);
  const ManufacturerStateData = useSelector((state) => state.ManufacturerStateData);

  useEffect(() => {
    dispatch(getMedicine());
    dispatch(getMedicineCategory());
    dispatch(getManufacturer());
  }, [dispatch]);

  useEffect(() => {
    if (MedicineStateData?.length && _id) {
      const item = MedicineStateData.find((x) => x._id === _id);
      if (item) {
        setData({
          name: item.name || "",
          medicineCategory: item.medicineCategory?._id || item.medicineCategory || "",
          manufacturer: item.manufacturer?._id || item.manufacturer || "",
          description: item.description || "",
          basePrice: item.basePrice || "",
          discount: item.discount ?? 0,
          finalPrice: item.finalPrice || item.basePrice || "",
          stockQuantity: item.stockQuantity || "",
          expireDate: item.expireDate || "",
          active: item.active !== undefined ? item.active : true,
          oldPics: item.pic || [],
        });
      }
    }
  }, [MedicineStateData, _id]);

  function getInputData(e) {
    const { name, value } = e.target;

    setData((old) => {
      const updated = {
        ...old,
        [name]: name === "active" ? value === "1" : value,
      };

      if (name === "basePrice" || name === "discount") {
        const bp = Number(name === "basePrice" ? value : old.basePrice) || 0;
        const disc = Number(name === "discount" ? value : old.discount) || 0;
        updated.finalPrice = Math.max(0, Math.round(bp - (bp * disc) / 100));
      }

      return updated;
    });
  }

  function handleFileChange(e) {
    if (e.target.files) {
      const filesArray = Array.from(e.target.files);
      setPics(filesArray);
      const urlPreviews = filesArray.map((file) => URL.createObjectURL(file));
      setPreviews(urlPreviews);
    }
  }

  function removeOldPic(index) {
    setData((old) => ({
      ...old,
      oldPics: old.oldPics.filter((_, i) => i !== index),
    }));
  }

  function postSubmit(e) {
    e.preventDefault();
    const newErrors = {};
    if (!data.name) newErrors.name = "Medicine Name is Mandatory";
    if (!data.medicineCategory) newErrors.medicineCategory = "Category is Mandatory";
    if (!data.description) newErrors.description = "Description is Mandatory";
    if (!data.basePrice) newErrors.basePrice = "Base Price is Mandatory";
    if (data.discount === "") newErrors.discount = "Discount is Mandatory";
    if (!data.stockQuantity) newErrors.stockQuantity = "Stock Quantity is Mandatory";
    if (!data.expireDate) newErrors.expireDate = "Expiry Date is Mandatory";

    if (Object.keys(newErrors).length > 0) {
      setError(newErrors);
      setShow(true);
      return;
    }

    const formData = new FormData();
    formData.append("_id", _id);
    formData.append("name", data.name);
    formData.append("medicineCategory", data.medicineCategory);
    if (data.manufacturer) formData.append("manufacturer", data.manufacturer);
    formData.append("description", data.description);
    formData.append("basePrice", data.basePrice);
    formData.append("discount", data.discount);
    formData.append("finalPrice", data.finalPrice || data.basePrice);
    formData.append("stockQuantity", data.stockQuantity);
    formData.append("stock", Number(data.stockQuantity) > 0);
    formData.append("expireDate", data.expireDate);
    formData.append("active", data.active);
    formData.append("oldPics", (data.oldPics || []).join(","));

    pics.forEach((file) => {
      formData.append("pic", file);
    });

    dispatch(updateMedicine(formData));
    navigate("/medicine");
  }

  return (
    <main className="dashboard-content">
      <div className="container-fluid px-3 px-lg-4 py-4">
        <div className="page-heading">
          <div className="page-heading-copy">
            <span className="page-icon">
              <i className="bi bi-pencil-square" aria-hidden="true"></i>
            </span>
            <div>
              <p className="eyebrow mb-1">Medicine Management</p>
              <h1 className="h3 mb-1">Update Medicine</h1>
              <p className="text-muted mb-0">Modify medicine details, inventory stock, and pricing.</p>
            </div>
          </div>
          <div className="heading-actions">
            <Link className="btn btn-outline-secondary btn-sm" to="/medicine">
              <i className="bi bi-arrow-left me-1"></i> Back to Medicines
            </Link>
          </div>
        </div>

        {show && Object.keys(error).length > 0 && (
          <div className="alert alert-danger alert-dismissible animate-fade-in" role="alert">
            Please resolve the validation errors below before updating.
            <button type="button" className="btn-close" onClick={() => setShow(false)} aria-label="Close" />
          </div>
        )}

        <div className="panel animate-slide-up">
          <form onSubmit={postSubmit}>
            <div className="row g-3">
              <div className="col-md-6">
                <label className="form-label" htmlFor="name">
                  Medicine Name <span className="text-danger">*</span>
                </label>
                <input
                  id="name"
                  name="name"
                  type="text"
                  className={`form-control ${show && error.name ? "is-invalid" : ""}`}
                  value={data.name}
                  onChange={getInputData}
                />
                {show && error.name && <div className="invalid-feedback">{error.name}</div>}
              </div>

              <div className="col-md-6">
                <label className="form-label" htmlFor="medicineCategory">
                  Medicine Category <span className="text-danger">*</span>
                </label>
                <select
                  id="medicineCategory"
                  name="medicineCategory"
                  className={`form-select ${show && error.medicineCategory ? "is-invalid" : ""}`}
                  value={data.medicineCategory}
                  onChange={getInputData}
                >
                  <option value="">Select Category</option>
                  {(MedicineCategoryStateData || []).map((cat) => (
                    <option key={cat._id} value={cat._id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
                {show && error.medicineCategory && (
                  <div className="invalid-feedback">{error.medicineCategory}</div>
                )}
              </div>

              <div className="col-md-6">
                <label className="form-label" htmlFor="manufacturer">
                  Manufacturer (Optional)
                </label>
                <select
                  id="manufacturer"
                  name="manufacturer"
                  className="form-select"
                  value={data.manufacturer}
                  onChange={getInputData}
                >
                  <option value="">Select Manufacturer</option>
                  {(ManufacturerStateData || []).map((mfg) => (
                    <option key={mfg._id} value={mfg._id}>
                      {mfg.companyName || mfg.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="col-md-6">
                <label className="form-label" htmlFor="expireDate">
                  Expiry Date <span className="text-danger">*</span>
                </label>
                <input
                  id="expireDate"
                  name="expireDate"
                  type="date"
                  className={`form-control ${show && error.expireDate ? "is-invalid" : ""}`}
                  value={data.expireDate}
                  onChange={getInputData}
                />
                {show && error.expireDate && <div className="invalid-feedback">{error.expireDate}</div>}
              </div>

              <div className="col-md-4">
                <label className="form-label" htmlFor="basePrice">
                  Base Price (₹) <span className="text-danger">*</span>
                </label>
                <input
                  id="basePrice"
                  name="basePrice"
                  type="number"
                  min="0"
                  className={`form-control ${show && error.basePrice ? "is-invalid" : ""}`}
                  value={data.basePrice}
                  onChange={getInputData}
                />
                {show && error.basePrice && <div className="invalid-feedback">{error.basePrice}</div>}
              </div>

              <div className="col-md-4">
                <label className="form-label" htmlFor="discount">
                  Discount (%) <span className="text-danger">*</span>
                </label>
                <input
                  id="discount"
                  name="discount"
                  type="number"
                  min="0"
                  max="100"
                  className={`form-control ${show && error.discount ? "is-invalid" : ""}`}
                  value={data.discount}
                  onChange={getInputData}
                />
                {show && error.discount && <div className="invalid-feedback">{error.discount}</div>}
              </div>

              <div className="col-md-4">
                <label className="form-label" htmlFor="finalPrice">
                  Final Price (₹)
                </label>
                <input
                  id="finalPrice"
                  name="finalPrice"
                  type="number"
                  className="form-control bg-light"
                  value={data.finalPrice}
                  readOnly
                />
              </div>

              <div className="col-md-6">
                <label className="form-label" htmlFor="stockQuantity">
                  Stock Quantity <span className="text-danger">*</span>
                </label>
                <input
                  id="stockQuantity"
                  name="stockQuantity"
                  type="number"
                  min="0"
                  className={`form-control ${show && error.stockQuantity ? "is-invalid" : ""}`}
                  value={data.stockQuantity}
                  onChange={getInputData}
                />
                {show && error.stockQuantity && <div className="invalid-feedback">{error.stockQuantity}</div>}
              </div>

              <div className="col-md-6">
                <label className="form-label" htmlFor="active">
                  Status
                </label>
                <select
                  id="active"
                  name="active"
                  className="form-select"
                  value={data.active ? "1" : "0"}
                  onChange={getInputData}
                >
                  <option value="1">Active</option>
                  <option value="0">Inactive</option>
                </select>
              </div>

              <div className="col-12">
                <label className="form-label">Current Images</label>
                <div className="d-flex flex-wrap gap-2 mb-2">
                  {data.oldPics && data.oldPics.length > 0 ? (
                    data.oldPics.map((src, i) => (
                      <div key={i} className="position-relative">
                        <img
                          src={src}
                          alt="Medicine"
                          className="rounded border"
                          style={{ width: 64, height: 64, objectFit: "cover" }}
                        />
                        <button
                          type="button"
                          className="btn btn-sm btn-danger position-absolute top-0 end-0 p-0 rounded-circle"
                          style={{ width: 20, height: 20, transform: "translate(30%, -30%)" }}
                          onClick={() => removeOldPic(i)}
                          title="Remove image"
                        >
                          ×
                        </button>
                      </div>
                    ))
                  ) : (
                    <span className="text-muted small">No existing images.</span>
                  )}
                </div>

                <label className="form-label" htmlFor="pic">
                  Add More Images
                </label>
                <input
                  id="pic"
                  name="pic"
                  type="file"
                  multiple
                  accept="image/*"
                  className="form-control"
                  onChange={handleFileChange}
                />
                {previews.length > 0 && (
                  <div className="d-flex flex-wrap gap-2 mt-2">
                    {previews.map((src, i) => (
                      <img
                        key={i}
                        src={src}
                        alt="New Preview"
                        className="rounded border"
                        style={{ width: 64, height: 64, objectFit: "cover" }}
                      />
                    ))}
                  </div>
                )}
              </div>

              <div className="col-12">
                <label className="form-label" htmlFor="description">
                  Description <span className="text-danger">*</span>
                </label>
                <textarea
                  id="description"
                  name="description"
                  rows={4}
                  className={`form-control ${show && error.description ? "is-invalid" : ""}`}
                  value={data.description}
                  onChange={getInputData}
                />
                {show && error.description && <div className="invalid-feedback">{error.description}</div>}
              </div>
            </div>

            <div className="d-flex justify-content-end gap-2 mt-4 pt-3 border-top">
              <Link to="/medicine" className="btn btn-outline-secondary">
                Cancel
              </Link>
              <button type="submit" className="btn btn-primary">
                <i className="bi bi-check-circle me-1"></i> Update Medicine
              </button>
            </div>
          </form>
        </div>
      </div>
    </main>
  );
}
