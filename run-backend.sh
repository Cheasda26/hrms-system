#!/usr/bin/env bash
set -e
export JAVA_HOME="/c/Program Files/Java/jdk-27.0.1.1"
export PATH="$JAVA_HOME/bin:$PATH"

TARGET="${1:-host}"
case "$TARGET" in
  host|hrms-host-backend) DIR="app/hrms-host-backend" ;;
  ess|hrms-ess-backend) DIR="app/hrms-ess-backend" ;;
  training|hrms-training-backend) DIR="app/hrms-training-backend" ;;
  *)
    echo "Usage: ./run-backend.sh [host | ess | training]"
    exit 1
    ;;
esac

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$SCRIPT_DIR/$DIR"
cmd.exe //c "mvnw.cmd spring-boot:run"
