/************************************************
 * @파일명 : srvyCnAnlsCnTab.js
 * @프로그램명 :  
 * @작성자 : Lee.Seoung.Jae
 * @작성일자: 2022. 10. 27. 오후 7:37:31
 * @수정로그 : 
 * [일자, 수정자] 내용 
 ************************************************/
 
//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();

var chartType = "";

//=================================================================================
// [Function]
//================================================================================= 

/**
 * 목록 데이터 조회
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doList(psStatus){
    var dsChart1 = app.lookup("dsChart1");
    var dsChart2 = app.lookup("dsChart2");
    var dsChart3 = app.lookup("dsChart3");
    
    dsChart1.clear();
    dsChart2.clear();
    dsChart3.clear();
    
	//조회 서브미션 호출
	util.Submit.send(app, "subList", function(pbSuccess){
		if(pbSuccess) {
		    var qustnbKndSeCd = app.lookup("subList").getMetadata("QUSTNB_KND_SE_CD");
		    for (var i = 0; i < dsChart1.getRowCount(); i++) {
                dsChart1.setValue(i, "QUSTNB_GRDNG_RELM_ESNTAL_NM", dsChart1.getValue(i, "QUSTNB_GRDNG_RELM_ESNTAL_NM").trim());
            }
		    if(qustnbKndSeCd == '004' || qustnbKndSeCd == '012' ||qustnbKndSeCd == '013' || qustnbKndSeCd == '014'){
		        //내재화
		        grdVisible("내재화");
		        app.lookup("opt4").value = "내재화 증상";
                app.lookup("opt3").value = "점수 70점 이상일 때 아래 설명을 참고하여 해석하세요.";
                
		        var beffatScore = dsChart1.getColumnData("BEFFAT_SCORE_AVG");
		        var aftfctScore = dsChart1.getColumnData("AFTFCT_SCORE_AVG");
		        for(var idx = 1; idx < beffatScore.length; idx++){
		            if(app.lookup("dsCn2").getRowCount() >= idx){
    		        	app.lookup("dsCn2").setValue(idx-1, "BEFFAT_SCORE_AVG", beffatScore[idx]);
		            }
		        }
		        for(var idx = 1; idx < aftfctScore.length; idx++){
                    if(app.lookup("dsCn2").getRowCount() >= idx){
                        app.lookup("dsCn2").setValue(idx-1, "AFTFCT_SCORE_AVG", aftfctScore[idx]);
                    }
                }
		    }else if(qustnbKndSeCd == '005' || qustnbKndSeCd == '007' || qustnbKndSeCd == '015' || qustnbKndSeCd == '016' || qustnbKndSeCd == '017'||qustnbKndSeCd == '018'||qustnbKndSeCd == '019'){
		        //외현화
		        grdVisible("외현화");
		        app.lookup("opt16").value = "외현화 증상";
                app.lookup("opt15").value = "아래 기준점수 이상일 경우 설명을 참고하여 해석하세요.";
		        
		        var beffatScore = dsChart1.getColumnData("BEFFAT_SCORE_AVG");
                var aftfctScore = dsChart1.getColumnData("AFTFCT_SCORE_AVG");
                
                for(var idx = 1; idx < beffatScore.length; idx++){
                    if(app.lookup("dsCn3").getRowCount() >= idx){
                        app.lookup("dsCn3").setValue(idx-1, "BEFFAT_SCORE_AVG", beffatScore[idx]);
                    }
                }
                for(var idx = 1; idx < aftfctScore.length; idx++){
                    if(app.lookup("dsCn3").getRowCount() >= idx){
                        app.lookup("dsCn3").setValue(idx-1, "AFTFCT_SCORE_AVG", aftfctScore[idx]);
                    }
                }
		    }else if(qustnbKndSeCd == '020' || qustnbKndSeCd == '023' ||  qustnbKndSeCd == '026'){
		        //그외
		        grdVisible("위험요인", qustnbKndSeCd);
		        app.lookup("opt6").value = "아래 기준점수 이상일 경우 설명을 참고하여 해석하세요.";
                app.lookup("opt9").value = "아래 기준점수 이상일 경우 설명을 참고하여 해석하세요.";
		        
		        //내용에 점수를 넣기위해 선언한 변수
		        var beffatScore = dsChart1.getColumnData("BEFFAT_SCORE_AVG");
                var aftfctScore = dsChart1.getColumnData("AFTFCT_SCORE_AVG");
                
                //차트2, 3에 들어갈 평균값을 구하기 위한 변수
                var befTot1 = 0;
                var aftTot1 = 0;
                var befTot2 = 0;
                var aftTot2 = 0;
                
                //평균값 구하고 차트마다 평균값을 넣음
                dsChart2.forEachOfUnfilteredRows(function(dataRow){
                    befTot1 += dataRow.getValue("BEFFAT_SCORE_AVG")*1;
                    aftTot1 += dataRow.getValue("AFTFCT_SCORE_AVG")*1;
                });
                dsChart2.insertRowData(0, false, {
                    QUSTNB_GRDNG_RELM_ESNTAL_NM: '평균',
                    BEFFAT_SCORE_AVG: (befTot1/dsChart2.getRowCount()) ? Math.ceil((befTot1/dsChart2.getRowCount())*100)/100 : null,
                    AFTFCT_SCORE_AVG: (aftTot1/dsChart2.getRowCount()) ? Math.ceil((aftTot1/dsChart2.getRowCount())*100)/100 : null,
                    ROW_NUM:1
                });
                
                dsChart3.forEachOfUnfilteredRows(function(dataRow){
                    befTot2 += dataRow.getValue("BEFFAT_SCORE_AVG")*1;
                    aftTot2 += dataRow.getValue("AFTFCT_SCORE_AVG")*1;
                });
                dsChart3.insertRowData(0, false, {
                    QUSTNB_GRDNG_RELM_ESNTAL_NM: '평균',
                    BEFFAT_SCORE_AVG: (befTot2/dsChart3.getRowCount()) ? Math.ceil((befTot2/dsChart3.getRowCount())*100)/100 : null,
                    AFTFCT_SCORE_AVG: (aftTot2/dsChart3.getRowCount()) ? Math.ceil((aftTot2/dsChart3.getRowCount())*100)/100 : null,
                    ROW_NUM:1
                });
                
                if(qustnbKndSeCd == '023' ||  qustnbKndSeCd == '026'){
                    setDscn(beffatScore, aftfctScore, app.lookup("dsCn6"), app.lookup("dsCn7"), 5, 9);
                }else{
                    setDscn(beffatScore, aftfctScore, app.lookup("dsCn4"), app.lookup("dsCn5"), 6, 14);
                }
                
                //차트 세팅
                app.lookup("cmnChartBar2").dataSet = app.lookup("dsChart2");
                app.lookup("cmnChartBar2").categoryColNm = "QUSTNB_GRDNG_RELM_ESNTAL_NM";
                app.lookup("cmnChartBar2").valueColNms = "BEFFAT_SCORE_AVG,AFTFCT_SCORE_AVG";
                app.lookup("cmnChartBar2").pushData();
                app.lookup("cmnChartBar2").redraw();
                
                app.lookup("cmnChartBar3").dataSet = app.lookup("dsChart3");
                app.lookup("cmnChartBar3").categoryColNm = "QUSTNB_GRDNG_RELM_ESNTAL_NM";
                app.lookup("cmnChartBar3").valueColNms = "BEFFAT_SCORE_AVG,AFTFCT_SCORE_AVG";
                app.lookup("cmnChartBar3").pushData();
                app.lookup("cmnChartBar3").redraw();
		    }else{
		        //내용없음
		        grdVisible("");
		    }
            
            //재활의지(동기, 신뢰, 협력)을 차트와 화면에 표시하는지 모르겠음. 이에 대한 처리는 안됨.
            
            app.lookup("dsCn2").setRowStateAll(cpr.data.tabledata.RowState.UNCHANGED);
            app.lookup("dsCn3").setRowStateAll(cpr.data.tabledata.RowState.UNCHANGED);
            app.lookup("dsCn4").setRowStateAll(cpr.data.tabledata.RowState.UNCHANGED);
            app.lookup("dsCn5").setRowStateAll(cpr.data.tabledata.RowState.UNCHANGED);
            app.lookup("dsCn6").setRowStateAll(cpr.data.tabledata.RowState.UNCHANGED);
            app.lookup("dsCn7").setRowStateAll(cpr.data.tabledata.RowState.UNCHANGED);
		    
			app.lookup("cmnChartBar1").pushData();
		    app.lookup("grpData").redraw();
		}
	});
}

/**
 * 그리드의 visible 여부를 결정
 */
function grdVisible(seCn, qustnbKndSeCd){
    if(seCn == "내재화"){
        app.lookup("cmnChartBar1").visible = true;
        app.lookup("grp2").visible = true;
        app.lookup("grp5").visible = false;
        app.lookup("grp3").visible = false;
        
        if(!app.lookup("dsChart1").getValue(0, "AFTFCT_SCORE_AVG")){
            app.lookup("grd1").columnVisible(1, true);
            app.lookup("grd1").columnVisible(2, false);
        }else{
            app.lookup("grd1").columnVisible(1, false);
            app.lookup("grd1").columnVisible(2, true);
        }
        
    }else if(seCn == "외현화"){
        app.lookup("cmnChartBar1").visible = true;
        app.lookup("grp2").visible = false;
        app.lookup("grp3").visible = false;
        app.lookup("grp5").visible = true;
        
        if(!app.lookup("dsChart1").getValue(0, "AFTFCT_SCORE_AVG")){
            app.lookup("grd4").columnVisible(3, true);
            app.lookup("grd4").columnVisible(4, false);
        }else{
            app.lookup("grd4").columnVisible(3, false);
            app.lookup("grd4").columnVisible(4, true);
        }
    }else if(seCn == "위험요인"){
        app.lookup("cmnChartBar1").visible = false;
        app.lookup("grp2").visible = false;
        app.lookup("grp3").visible = true;
        app.lookup("grp5").visible = false;
        
        if(qustnbKndSeCd == '023' ||  qustnbKndSeCd == '026'){
            app.lookup("dsChart1").copyToDataSet(app.lookup("dsChart2"), "ROW_NUM > 1 && ROW_NUM <= 5");
            app.lookup("dsChart1").copyToDataSet(app.lookup("dsChart3"), "ROW_NUM >= 6");
        }else{
            app.lookup("dsChart1").copyToDataSet(app.lookup("dsChart2"), "ROW_NUM > 1 && ROW_NUM <= 6");
            app.lookup("dsChart1").copyToDataSet(app.lookup("dsChart3"), "ROW_NUM >= 7");
        }
        
    }else{
        app.lookup("grp2").visible = false;
        app.lookup("grp3").visible = false;
        app.lookup("grp5").visible = false;
    }
    app.lookup("grpData").redraw();
    
}

/**
 * 위험요인/보호요인일 경우 보호자/지도자용 판단 후 내용 표시
 * beffatScore : 사전점수 배열, aftfctScore : 사후점수 배열, dsCn1 : 위험요인내용 데이터셋
 * dsCn2 : 보호요인 내용 데이터셋, firstNum : 보호자/지도자 경우 위험요인내용 구분, 
 * secondNum : 보호자/지도자 경우 보호요인 내용 구분
 */
function setDscn(beffatScore, aftfctScore, dsCn1, dsCn2, firstNum, secondNum){
    app.lookup("grd2").init({
        "dataSet": dsCn1,
        "resizableColumns": "all",
        "columns": [
            {"width": "200px"},
            {"width": "100px"},
            {"width": "100px"},
            {
                "width": "60px",
//                "visible": false
            },
            {"width": "60px"},
            {"width": "500px"}
        ],
        "header": {
            "rows": [{"height": "26px"}],
            "cells": [
                {
                    "constraint": {"rowIndex": 0, "colIndex": 0},
                    "configurator": function(cell){
                        cell.text = "영역구분";
                    }
                },
                {
                    "constraint": {"rowIndex": 0, "colIndex": 1},
                    "configurator": function(cell){
                        cell.text = "기준점수(남)";
                    }
                },
                {
                    "constraint": {"rowIndex": 0, "colIndex": 2},
                    "configurator": function(cell){
                        cell.text = "기준점수(여)";
                    }
                },
                {
                    "constraint": {"rowIndex": 0, "colIndex": 3},
                    "configurator": function(cell){
                        cell.text = "점수";
                    }
                },
                {
                    "constraint": {"rowIndex": 0, "colIndex": 4},
                    "configurator": function(cell){
                        cell.text = "점수";
                    }
                },
                {
                    "constraint": {"rowIndex": 0, "colIndex": 5},
                    "configurator": function(cell){
                        cell.text = "내용";
                    }
                }
            ]
        },
        "detail": {
            "rows": [{"height": "40px"}],
            "cells": [
                {
                    "constraint": {"rowIndex": 0, "colIndex": 0},
                    "configurator": function(cell){
                        cell.columnName = "QUSTNB_GRDNG_RELM_ESNTAL_NM";
                        cell.style.css({
                            "text-align" : "left"
                        });
                    }
                },
                {
                    "constraint": {"rowIndex": 0, "colIndex": 1},
                    "configurator": function(cell){
                        cell.columnName = "M_CRTR_SCORE";
                        cell.control = (function(){
                            var crtrScore = new cpr.controls.Output("crtrScore1");
                            crtrScore.displayExp = "value + \"점\"";
                            crtrScore.style.css({
                                "text-align" : "right"
                            });
                            crtrScore.bind("value").toDataColumn("M_CRTR_SCORE");
                            return crtrScore;
                        })();
                        cell.controlConstraint = {};
                    }
                },
                {
                    "constraint": {"rowIndex": 0, "colIndex": 2},
                    "configurator": function(cell){
                        cell.columnName = "F_CRTR_SCORE";
                        cell.control = (function(){
                            var crtrScore = new cpr.controls.Output("crtrScore2");
                            crtrScore.displayExp = "value + \"점\"";
                            crtrScore.style.css({
                                "text-align" : "right"
                            });
                            crtrScore.bind("value").toDataColumn("F_CRTR_SCORE");
                            return crtrScore;
                        })();
                        cell.controlConstraint = {};
                    }
                },
                {
                    "constraint": {"rowIndex": 0, "colIndex": 3},
                    "configurator": function(cell){
                        cell.columnName = "BEFFAT_SCORE_AVG";
                        cell.control = (function(){
                            var output_12 = new cpr.controls.Output("opt11");
                            output_12.displayExp = "value + \"점\"";
                            output_12.style.css({
                                "text-align" : "right"
                            });
                            output_12.bind("value").toDataColumn("BEFFAT_SCORE_AVG");
                            return output_12;
                        })();
                        cell.controlConstraint = {};
                    }
                },
                {
                    "constraint": {"rowIndex": 0, "colIndex": 4},
                    "configurator": function(cell){
                        cell.columnName = "AFTFCT_SCORE_AVG";
                        cell.control = (function(){
                            var output_13 = new cpr.controls.Output("opt21");
                            output_13.displayExp = "value + \"점\"";
                            output_13.style.css({
                                "text-align" : "right"
                            });
                            output_13.bind("value").toDataColumn("AFTFCT_SCORE_AVG");
                            return output_13;
                        })();
                        cell.controlConstraint = {};
                    }
                },
                {
                    "constraint": {"rowIndex": 0, "colIndex": 5},
                    "configurator": function(cell){
                        cell.columnName = "CONTENT";
                        cell.control = (function(){
                            var output_14 = new cpr.controls.Output("opt5");
                            output_14.bind("value").toDataColumn("CONTENT");
                            return output_14;
                        })();
                        cell.controlConstraint = {};
                    }
                }
            ]
        }
    });
    app.lookup("grd3").init({
        "dataSet": dsCn2,
        "resizableColumns": "all",
        "columns": [
            {"width": "200px"},
            {"width": "100px"},
            {"width": "100px"},
            {
                "width": "60px",
//                "visible": false
            },
            {"width": "60px"},
            {"width": "700px"}
        ],
        "header": {
            "rows": [{"height": "26px"}],
            "cells": [
                {
                    "constraint": {"rowIndex": 0, "colIndex": 0},
                    "configurator": function(cell){
                        cell.text = "영역구분";
                    }
                },
                {
                    "constraint": {"rowIndex": 0, "colIndex": 1},
                    "configurator": function(cell){
                        cell.text = "기준점수(남)";
                    }
                },
                {
                    "constraint": {"rowIndex": 0, "colIndex": 2},
                    "configurator": function(cell){
                        cell.text = "기준점수(여)";
                    }
                },
                {
                    "constraint": {"rowIndex": 0, "colIndex": 3},
                    "configurator": function(cell){
                        cell.text = "점수";
                    }
                },
                {
                    "constraint": {"rowIndex": 0, "colIndex": 4},
                    "configurator": function(cell){
                        cell.text = "점수";
                    }
                },
                {
                    "constraint": {"rowIndex": 0, "colIndex": 5},
                    "configurator": function(cell){
                        cell.text = "내용";
                    }
                }
                
            ]
        },
        "detail": {
            "rows": [{"height": "40px"}],
            "cells": [
                {
                    "constraint": {"rowIndex": 0, "colIndex": 0},
                    "configurator": function(cell){
                        cell.columnName = "QUSTNB_GRDNG_RELM_ESNTAL_NM";
                        cell.style.css({
                            "text-align" : "left"
                        });
                    }
                },
                {
                    "constraint": {"rowIndex": 0, "colIndex": 1},
                    "configurator": function(cell){
                        cell.columnName = "M_CRTR_SCORE";
                        cell.control = (function(){
                            var crtrScore = new cpr.controls.Output("crtrScore3");
                            crtrScore.displayExp = "value + \"점\"";
                            crtrScore.style.css({
                                "text-align" : "right"
                            });
                            crtrScore.bind("value").toDataColumn("M_CRTR_SCORE");
                            return crtrScore;
                        })();
                        cell.controlConstraint = {};
                    }
                },
                {
                    "constraint": {"rowIndex": 0, "colIndex": 2},
                    "configurator": function(cell){
                        cell.columnName = "F_CRTR_SCORE";
                        cell.control = (function(){
                            var crtrScore = new cpr.controls.Output("crtrScore4");
                            crtrScore.displayExp = "value + \"점\"";
                            crtrScore.style.css({
                                "text-align" : "right"
                            });
                            crtrScore.bind("value").toDataColumn("F_CRTR_SCORE");
                            return crtrScore;
                        })();
                        cell.controlConstraint = {};
                    }
                },
                {
                    "constraint": {"rowIndex": 0, "colIndex": 3},
                    "configurator": function(cell){
                        cell.columnName = "BEFFAT_SCORE_AVG";
                        cell.control = (function(){
                            var output_18 = new cpr.controls.Output("opt20");
                            output_18.displayExp = "value + \"점\"";
                            output_18.style.css({
                                "text-align" : "right"
                            });
                            output_18.bind("value").toDataColumn("BEFFAT_SCORE_AVG");
                            return output_18;
                        })();
                        cell.controlConstraint = {};
                    }
                },
                {
                    "constraint": {"rowIndex": 0, "colIndex": 4},
                    "configurator": function(cell){
                        cell.columnName = "AFTFCT_SCORE_AVG";
                        cell.control = (function(){
                            var output_16 = new cpr.controls.Output("opt7");
                            output_16.displayExp = "value + \"점\"";
                            output_16.style.css({
                                "text-align" : "right"
                            });
                            output_16.bind("value").toDataColumn("AFTFCT_SCORE_AVG");
                            return output_16;
                        })();
                        cell.controlConstraint = {};
                    }
                },
                {
                    "constraint": {"rowIndex": 0, "colIndex": 5},
                    "configurator": function(cell){
                        cell.columnName = "CONTENT";
                        cell.control = (function(){
                            var output_17 = new cpr.controls.Output("opt8");
                            output_17.bind("value").toDataColumn("CONTENT");
                            return output_17;
                        })();
                        cell.controlConstraint = {};
                    }
                }
            ]
        }
    });
    
    if(app.lookup("dsChart1").getValue(0, "AFTFCT_SCORE_AVG") != null
        && app.lookup("dsChart1").getValue(0, "AFTFCT_SCORE_AVG") != 0
        && app.lookup("dsChart1").getValue(0, "AFTFCT_SCORE_AVG").trim() != ''){
        app.lookup("grd2").columnVisible(3, false);
        app.lookup("grd2").columnVisible(4, true);
        app.lookup("grd3").columnVisible(3, false);
        app.lookup("grd3").columnVisible(4, true);
    }else{
        app.lookup("grd2").columnVisible(3, true);
        app.lookup("grd2").columnVisible(4, false);
        app.lookup("grd3").columnVisible(3, true);
        app.lookup("grd3").columnVisible(4, false);
    }
    
    //내용에 점수를 넣음
    var idx1 = 0;
    var idx2 = 0;
    for(var idx = 1; idx < beffatScore.length; idx++){
        if(idx < firstNum){
            dsCn1.setValue(idx1, "BEFFAT_SCORE_AVG", beffatScore[idx]);
            idx1++;
        }else if(idx < secondNum){
            dsCn2.setValue(idx2, "BEFFAT_SCORE_AVG", beffatScore[idx]);
            idx2++;
        }
    }
    
    idx1 = 0;
    idx2 = 0;
    
    for(var idx = 1; idx < aftfctScore.length; idx++){
        if(idx < firstNum){
            dsCn1.setValue(idx1, "AFTFCT_SCORE_AVG", aftfctScore[idx]);
            idx1++;
        }else if(idx < secondNum){
            dsCn2.setValue(idx2, "AFTFCT_SCORE_AVG", aftfctScore[idx]);
            idx2++;
        }
    }
}

//=================================================================================
// [Control Event Function]
//=================================================================================

function setTabData(psData) {
    app.lookup("dmSearch").build(psData);
    doList();
    app.lookup("grd1").setFilter("QUSTNB_GRDNG_RELM_ESNTAL_NM != '평균'");
}
exports.setTabData = setTabData;










