<script>
export default {
  onLaunch() {
    console.log('Cloud music app launched')
  }
}
</script>

<style lang="scss">
@import './uni.scss';

page {
  min-height: 100%;
  background: #f7f7f8;
  color: #17181a;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'PingFang SC',
    'Microsoft YaHei', sans-serif;
}

view,
text,
input,
button {
  box-sizing: border-box;
}

button {
  padding: 0;
  border: 0;
  background: transparent;
  line-height: 1;
}

button::after {
  border: 0;
}
</style>
