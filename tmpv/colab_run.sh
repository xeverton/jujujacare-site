#!/bin/bash
# Renderiza a história 3D do Juju no Google Colab (GPU)
set -e
cd /content
if [ ! -x blender/blender ]; then
  echo ">> baixando Blender 4.2 LTS"
  wget -q https://download.blender.org/release/Blender4.2/blender-4.2.0-linux-x64.tar.xz
  tar xf blender-4.2.0-linux-x64.tar.xz && mv blender-4.2.0-linux-x64 blender && rm blender-4.2.0-linux-x64.tar.xz
fi
apt-get -qq update >/dev/null 2>&1 || true
apt-get -qq install -y libxi6 libxkbcommon0 libsm6 libxrender1 libxxf86vm1 libgl1 libegl1 >/dev/null 2>&1 || true
mkdir -p job && cd job
B=https://raw.githubusercontent.com/xeverton/jujujacare-site/up-guardar/tmpv
wget -q -O juju3d.py $B/juju3d.py
wget -q -O anim.py $B/anim.py
nvidia-smi -L || echo "SEM GPU - mude o ambiente para T4 GPU"
FIM=${FIM:-601}; SAMPLES=${SAMPLES:-48}; RES=${RES:-100}
echo ">> renderizando quadros 1-$FIM ($SAMPLES amostras, $RES%)"
/content/blender/blender -b -P anim.py -- /content/frames 1 $FIM $SAMPLES $RES gpu 2>&1 | grep --line-buffered -E "^GPU|^Saved [0-9]|Error|Traceback" | awk '/^Saved/{n++; if(n%25==0) print "quadro", $2, "pronto -", strftime("%H:%M:%S"); fflush(); next} {print; fflush()}'
echo ">> montando o vídeo"
ffmpeg -y -v error -framerate 24 -i /content/frames/%04d.png -c:v libx264 -crf 17 -preset slow -pix_fmt yuv420p /content/juju3d_historia.mp4
ls -la /content/juju3d_historia.mp4
echo ">> PRONTO: /content/juju3d_historia.mp4"
