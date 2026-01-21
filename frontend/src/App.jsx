import { useState } from 'react';
import { AppBar, Toolbar, Typography, Container, Paper, Button, CircularProgress, Box } from '@mui/material';
import { DropzoneArea } from 'mui-file-dropzone';
import axios from 'axios';
import './App.css';

// 1. Import your image from the assets folder
import bgImage from './assets/Default_A_serene_landscape_featuring_elements_like_a_sunrise_o_0.jpg';

function App() {
  const [selectedFile, setSelectedFile] = useState(null);
  const [prediction, setPrediction] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleFileChange = (files) => {
    if (files.length > 0) {
      setSelectedFile(files[0]);
      setPrediction(null);
    } else {
      setSelectedFile(null);
    }
  };

  const onPredict = async () => {
    if (!selectedFile) return alert("Please upload a potato leaf image!");
    setLoading(true);
    let formData = new FormData();
    formData.append("file", selectedFile);
    try {
      const res = await axios.post("http://localhost:8001/predict", formData);
      setPrediction(res.data);
    } catch (error) {
      console.error("Error:", error);
      alert("Backend not responding. Is FastAPI running on port 8001?");
    } finally {
      setLoading(false);
    }
  };

  return (
    // 2. Apply the background image to this main wrapper
    <div className="App" style={{ 
      backgroundImage: `url(${bgImage})`,
      backgroundSize: 'cover',
      backgroundPosition: 'center',
      backgroundAttachment: 'fixed',
      minHeight: '100vh',
      width: '100vw'
    }}>
      <AppBar position="static" sx={{ marginBottom: 4, backgroundColor: 'rgba(46, 125, 50, 0.9)' }}>
        <Toolbar>
          <Typography variant="h6">Potato Disease Classifier</Typography>
        </Toolbar>
      </AppBar>

      <Container maxWidth="md">
        {/* 3. Added semi-transparent white (0.85) so the background shows through slightly */}
        <Paper elevation={3} sx={{ padding: 4, textAlign: 'center', backgroundColor: 'rgba(255, 255, 255, 0.85)', borderRadius: '15px' }}>
          <Typography variant="h4" gutterBottom color="primary" sx={{ fontWeight: 'bold' }}>
            Upload Leaf Image
          </Typography>
          
          <Box sx={{ marginY: 3 }}>
            <DropzoneArea
              acceptedFiles={['image/*']}
              dropzoneText={"Drag and drop an image of a potato leaf here or click"}
              onChange={handleFileChange}
              filesLimit={1}
              showAlerts={false}
            />
          </Box>

          <Button 
            variant="contained" 
            color="success" 
            size="large"
            onClick={onPredict} 
            disabled={loading || !selectedFile}
            startIcon={loading && <CircularProgress size={20} color="inherit" />}
            sx={{ paddingX: 5 }}
          >
            {loading ? "Analyzing..." : "Predict Disease"}
          </Button>

          {prediction && (
            <Paper variant="outlined" sx={{ marginTop: 4, padding: 3, backgroundColor: 'rgba(241, 248, 233, 0.9)', border: '2px solid #2e7d32' }}>
              <Typography variant="h5" color="secondary">
                Result: <strong>{prediction.class}</strong>
              </Typography>
              <Typography variant="h6">
                Confidence: {(prediction.confidence * 100).toFixed(2)}%
              </Typography>
            </Paper>
          )}
        </Paper>
      </Container>
    </div>
  );
}

export default App;