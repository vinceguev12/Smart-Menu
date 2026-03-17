async function checkMyModels() {
  const apiKey = "AIzaSyC5YPD5KqXc4r9xY4nMTcMbpFqVg-T6HJA"; 
  const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`);
  const data = await response.json();
  
  console.log("=== MODELS YOUR API KEY CAN USE ===");
  data.models.forEach(model => {
    // Only show models that support text/image generation
    if (model.supportedGenerationMethods.includes("generateContent")) {
      console.log(model.name.replace('models/', ''));
    }
  });
}

checkMyModels();