import { useState, useContext } from "react"
import { useNavigate } from "react-router-dom"
import AuthContext  from "../context/AuthContext"

function RegisterPage() {
  const { setToken, setUser } = useContext(AuthContext) // <-- context
  const [formData, setFormData] = useState({
    email: "",
    username: "",
    password: "",
    confirmPassword: "",
    phone_number: "",
    adresse: "",
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const navigate = useNavigate()

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
    if (error) setError("")
  }

  const validateForm = () => {
    const { email, username, password, confirmPassword, phone_number } = formData

    if (!email || !username || !password || !confirmPassword) {
      throw new Error("Veuillez remplir tous les champs obligatoires")
    }
    if (!/\S+@\S+\.\S+/.test(email)) throw new Error("Veuillez entrer une adresse email valide")
    if (password !== confirmPassword) throw new Error("Les mots de passe ne correspondent pas")
    if (password.length < 6) throw new Error("Le mot de passe doit contenir au moins 6 caractères")
    if (!/(?=.*[A-Z])(?=.*[a-z])(?=.*\d)(?=.*[!@#$%^&*])/.test(password))
      throw new Error("Le mot de passe doit contenir une majuscule, une minuscule, un chiffre et un symbole")
    if (phone_number && !/^\+216\d{8}$/.test(phone_number))
      throw new Error("Veuillez entrer un numéro de téléphone tunisien valide (+216XXXXXXXX)")
  }

  const handleRegister = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError("")

    try {
      validateForm()

      const response = await fetch("http://localhost:5000/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...formData, role: "user" }),
      })
      const data = await response.json()

      if (!response.ok) throw new Error(data.message || "Erreur lors de l'inscription")

      // Store token and user in context
      if (data.token) setToken(data.token)
      if (data.user) setUser(data.user)

      // Also store in localStorage for persistence
     

      navigate("/") // redirect to Home after registration
    } catch (err) {
      setError(err.message || "Une erreur est survenue")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
      <div className="max-w-md w-full bg-white rounded-3xl shadow-lg p-8 space-y-6">
        <h2 className="text-2xl font-bold text-center">Inscription</h2>
        {error && <div className="text-red-600 text-center">{error}</div>}
        <form onSubmit={handleRegister} className="space-y-4">
          <input
            type="email"
            name="email"
            placeholder="Email"
            value={formData.email}
            onChange={handleInputChange}
            className="w-full px-4 py-3 border rounded-lg"
            required
          />
          <input
            type="text"
            name="username"
            placeholder="Nom d'utilisateur"
            value={formData.username}
            onChange={handleInputChange}
            className="w-full px-4 py-3 border rounded-lg"
            required
          />
          <input
            type="password"
            name="password"
            placeholder="Mot de passe"
            value={formData.password}
            onChange={handleInputChange}
            className="w-full px-4 py-3 border rounded-lg"
            required
          />
          <input
            type="password"
            name="confirmPassword"
            placeholder="Confirmer le mot de passe"
            value={formData.confirmPassword}
            onChange={handleInputChange}
            className="w-full px-4 py-3 border rounded-lg"
            required
          />
          <input
            type="tel"
            name="phone_number"
            placeholder="+216XXXXXXXX"
            value={formData.phone_number}
            onChange={handleInputChange}
            className="w-full px-4 py-3 border rounded-lg"
          />
          <textarea
            name="adresse"
            placeholder="Adresse"
            value={formData.adresse}
            onChange={handleInputChange}
            className="w-full px-4 py-3 border rounded-lg"
          />
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 disabled:opacity-50"
          >
            {loading ? "Inscription en cours..." : "S'inscrire"}
          </button>
        </form>
      </div>
    </div>
  )
}

export default RegisterPage
