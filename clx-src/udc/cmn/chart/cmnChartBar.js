/************************************************
 * chart.js
 * Created at 2022. 3. 21. 오전 11:13:32.
 *
 * @author You Minsang
 ************************************************/

//=================================================================================
// [Object Setting]
//================================================================================= 

var moChart = null;
var moData = [];

//=================================================================================
// [Function]
//================================================================================= 

/**
 * UDC 컨트롤이 그리드의 뷰 모드에서 표시할 텍스트를 반환합니다.
 */
exports.getText = function() {
    // TODO: 그리드의 뷰 모드에서 표시할 텍스트를 반환하는 하는 코드를 작성해야 합니다.
    return "";
};

/**
 * 차트 옵션을 반환합니다.
 * @param {cpr.data.DataSet} poDataSet 데이터 셋
 */
function getOption(poDataSet) {
    
    /** @type cpr.data.DataSet */
    var vcDataset = poDataSet;
    var voOption = {};
    
    var vsBarType = app.getAppProperty("barType");
    var vsCatgoColNms = app.getAppProperty("categoryColNm");
    var vsValColNms = app.getAppProperty("valueColNms");
    var vsTitle = app.getAppProperty("title");
    var vaSeries = [];
    
    if (!ValueUtil.isNull(vsTitle)) {
        var vsTitlePosition = app.getAppProperty("titlePosition");
        var vaTitlePosition = vsTitlePosition.split("-");
        
        voOption["title"] = {
            text: vsTitle,
            top: vaTitlePosition[0],
            left: vaTitlePosition[1],
            textStyle: {
                fontSize: '18'
            }
        }
    }
    
    if (vsBarType == "vertical") {
        voOption["xAxis"] = {
            type: 'category',
            data: vcDataset.getColumnData(vsCatgoColNms),
            axisLabel:{
                fontWeight: 'bold'
            }
        }
        
        voOption["yAxis"] = {
            type: 'value'
        }
    } else {
        voOption["xAxis"] = {
            type: 'value'
        }
        
        voOption["yAxis"] = {
            type: 'category',
            data: vcDataset.getColumnData(vsCatgoColNms),
            axisLabel:{
                fontWeight: 'bold'
            }
        }
    }
    
    //TODO 이승재 - 점수별로 차트 색깔 변경
    
    vsValColNms.split(",").forEach(function(colNm, idx) {
        var label = '';
        if(colNm == "BEFFAT_SCORE_AVG"){
            label = "사전";
        }else{
            label = '사후';
        }
        var col = vcDataset.getColumnData(colNm);
        var value = [];
        col.forEach(function(val){
        	if(val > 70){
        	    value.push({
        	        value : val,
        	        itemStyle: {
        	            color: '#e85347',
        	        }
        	    });
        	}else if(val >= 60){
        	    value.push({
                    value : val,
                    itemStyle: {
                        color: '#f4bd0e'
                    }
                });
        	}else if(val < 60 && val > 0){
        	    value.push({
                    value : val,
                    itemStyle: {
                        color: '#91cc75'
                    }
                });
        	}else if(val == 0){
        	    value.push({
                    value : null
                });
        	}
        });
        
        var name = vcDataset.getHeader(colNm).getInfo();
        if (ValueUtil.isNull(name)) {
            name = vcDataset.getHeader(colNm).getName();
        }
        
        var voSeries = {
            name: vcDataset.getHeader(colNm).getInfo(),
            data: value,
//            data: vcDataset.getColumnData(colNm),
            type: 'bar',
            label: {
                show: true
                , formatter: label
                , fontSize:10
            }
        }
        
        vaSeries.push(voSeries);
    });
    
    voOption["series"] = vaSeries;
    
    voOption["tooltip"] = {
        trigger: 'axis',
        axisPointer: {
            type: 'shadow'
        }
    };
    
    var vsLengedPosition = app.getAppProperty("legendPosition");
    if (vsLengedPosition != "none") {
        voOption["legend"] = {
            top: vsLengedPosition
        };
    }
    
    return voOption;
}

/**
 * bar 차트를 그립니다.
 */
function drawChart() {
    
    cpr.core.DeferredUpdateManager.INSTANCE.asyncExec(function() {
        var poContent = app.lookup("shlChart").getComponent("voContent");
        
        moChart = echarts.init(poContent);
        /** @type cpr.data.DataSet */
        var vcDataset = app.getAppProperty("dataSet");
        
        if (vcDataset) {
            var voOption = getOption(vcDataset);
            moChart.setOption(voOption);
        }
        
        window.addEventListener("resize", function(e) {
            if (!app.disposed) {
                if (moChart) {
                    moChart.resize();
                }
            }
        });
    });
}

/**
 * 차트에 변경된 데이터를 삽입합니다.
 * @param {cpr.data.DataSet} poDataSet? 데이터 셋이 변경된 경우 적용
 */
function pushData(poDataSet) {
    
    if (!moChart) return;
    
    var vcDataSet = poDataSet;
    
    if (!vcDataSet) vcDataSet = app.getAppProperty("dataSet");
    
    var voOption = getOption(vcDataSet);
    moChart.setOption(voOption);
    
}
exports.pushData = pushData;

window.addEventListener("resize", function(e) {
    cpr.core.NotificationCenter.INSTANCE.post("chart-resize", {
        chart: moChart
    });
});

//=================================================================================
// [Control Event Function]
//=================================================================================

/*
 * 쉘에서 init 이벤트 발생 시 호출.
 */
function onShl1Init( /* cpr.events.CUIEvent */ e) {
    /** 
     * @type cpr.controls.UIControlShell
     */
    var shl1 = e.control;
    var voContent = e.content;
    
    if (moChart) {
        // 쉘이 축소되어 정상적으로 그리지 못했을 경우 resize 적용    
        if (moChart.getWidth() == 0 || moChart.getHeight() == 0) {
            cpr.core.DeferredUpdateManager.INSTANCE.asyncExec(function() {
                var voHostActr = app.getHost().getActualRect();
                var vnHostWidth = voHostActr.width;
                var vnHostHeight = voHostActr.height;
                console.log(voHostActr);
                moChart.resize({
                    width: vnHostWidth,
                    height: vnHostHeight
                });
            });
        } else {          
            cpr.core.DeferredUpdateManager.INSTANCE.asyncExec(function() {
                moChart.resize({
                    width: "auto",
                    height: "auto"
                });
            });            
        }
    }
    
    if (voContent && moChart) {
        e.preventDefault();
    }
}

/*
 * 쉘에서 load 이벤트 발생 시 호출.
 */
function onShl1Load( /* cpr.events.CUIEvent */ e) {
    /** 
     * @type cpr.controls.UIControlShell
     */
    var shl1 = e.control;
    var voContent = e.content;
    
    shl1.registerComponent("voContent", voContent);
    
    cpr.core.DeferredUpdateManager.INSTANCE.asyncExec(function() {
        drawChart();
    });
    
}