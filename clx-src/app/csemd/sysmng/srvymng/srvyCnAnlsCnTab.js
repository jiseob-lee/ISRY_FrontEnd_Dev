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
    var dsChart1Copy = app.lookup("dsChart1Copy");
    var dsCn = app.lookup("dsCn");
    
    dsChart1.clear();
    dsChart1Copy.clear();
    app.lookup("dsChart2").clear();
    app.lookup("dsChart2Copy").clear();
    
	//조회 서브미션 호출
	util.Submit.send(app, "subList", function(pbSuccess){
		if(pbSuccess) {
		    //copy하지 않으면 차의 6글자 초과하는 컬럼명이 다시 한줄로 되어 화면 출력 오류가난다.
            dsChart1.copyToDataSet(dsChart1Copy, "getValue('QUSTNB_GRDNG_RELM_ESNTAL_NM') != '평균'");
            
		    //넘어온 데이터 값 trim 처리
		    for(var i = 0; i < dsChart1.getRowCount(); i++){
		        dsChart1.setValue(i, "QUSTNB_GRDNG_RELM_ESNTAL_NM", dsChart1.getValue(i, "QUSTNB_GRDNG_RELM_ESNTAL_NM").trim());
		    }
		    
		    dsChart1Copy.forEachOfUnfilteredRows(function(dataRow){
                if(dataRow.getValue("QUSTNB_GRDNG_RELM_ESNTAL_NM").includes("\n")){
                    var a = (dataRow.getValue("QUSTNB_GRDNG_RELM_ESNTAL_NM")+"").split("\n");
                    var b = "";
                    a.forEach(function(each){
                        b += each;
                    });
                    
                    dataRow.setValue("QUSTNB_GRDNG_RELM_ESNTAL_NM", b);
                }
            });
		    
		    //넘어온 데이터 값 trim 처리, 내용과 내재화 등 구분 내용 입력
		    for(var i = 0; i < dsChart1Copy.getRowCount(); i++){
                dsChart1Copy.setValue(i, "QUSTNB_GRDNG_RELM_ESNTAL_NM", dsChart1Copy.getValue(i, "QUSTNB_GRDNG_RELM_ESNTAL_NM").trim());
                for(var j = 0; j < dsCn.getRowCount(); j++){
                    if(dsChart1Copy.getValue(i, "QUSTNB_GRDNG_RELM_ESNTAL_NM") == dsCn.getValue(j, "QUSTNB_GRDNG_RELM_ESNTAL_NM")){
                        
                        //중독은 내재화/외현화 모두 존재하므로 따로 지정해줌
                        if(dsChart1Copy.getValue(i, "QUSTNB_GRDNG_RELM_ESNTAL_NM") == "중독" && dsChart1Copy.getValue(i-1, "SE") == "내재화"){
                            dsChart1Copy.setValue(i, "CONTENT", dsCn.getValue(7, "CONTENT"));
                            dsChart1Copy.setValue(i, "SE", dsCn.getValue(7, "SE"));
                            dsChart1Copy.setValue(i, "DISPLY_NM", dsCn.getValue(7, "DISPLY_NM"));
                        }else if(dsChart1Copy.getValue(i, "QUSTNB_GRDNG_RELM_ESNTAL_NM") == "중독" && dsChart1Copy.getValue(i-1, "SE") == "외현화"){
                            dsChart1Copy.setValue(i, "CONTENT", dsCn.getValue(12, "CONTENT"));
                            dsChart1Copy.setValue(i, "SE", dsCn.getValue(12, "SE"));
                            dsChart1Copy.setValue(i, "DISPLY_NM", dsCn.getValue(12, "DISPLY_NM"));
                        }else{
                            dsChart1Copy.setValue(i, "CONTENT", dsCn.getValue(j, "CONTENT"));
                            dsChart1Copy.setValue(i, "SE", dsCn.getValue(j, "SE"));
                            dsChart1Copy.setValue(i, "DISPLY_NM", dsCn.getValue(j, "DISPLY_NM"));
                        }
                    }
                }
            }
            
            //재활의지(동기, 신뢰, 협력)을 차트와 화면에 표시하는지 모르겠음. 이에 대한 처리는 안됨.
            
            dsChart1Copy.setRowStateAll(cpr.data.tabledata.RowState.UNCHANGED);
		    
		    //증상 설명 그리드에 표현하기 위한 코드
		    switch(dsChart1Copy.getValue(0, "SE")){
                case "내재화" :
                    chartType = "inner";
                    app.lookup("opt4").value = "내재화 증상";
                    app.lookup("opt3").value = "점수 70점 이상일 때 아래 설명을 참고하여 해석하세요.";
                    grdVisible("내재화");
                    break;
                case "외현화" :
                    chartType = "outer";
                    app.lookup("opt4").value = "외현화 증상";
                    app.lookup("opt3").value = "점수 2점 이상일 때 아래 설명을 참고하여 해석하세요.";
                    grdVisible("외현화");
                    break;
                case "위험요인" :
                case "보호요인" :
                    dsChart1.copyToDataSet(app.lookup("dsChart2"), "'SE == 보호요인'");
                    dsChart1Copy.copyToDataSet(app.lookup("dsChart2Copy"), "'SE == 보호요인'");
                    dsChart1.setFilter("'SE == 위험요인'");
                    dsChart1Copy.setFilter("'SE == 위험요인'");
                    app.lookup("opt6").value = "점수 4.0점 이상일 때 아래 설명을 참고하여 해석하세요.";
                    app.lookup("opt9").value = "점수 2.0점 이상일 때 아래 설명을 참고하여 해석하세요.";
                    grdVisible("위험요인");
                    break;
                case "" :
                case null:
                    grdVisible("");
                    break;
                default :
                    break;
            }
            
            if(!app.lookup("dsChart1Copy").getValue(1, "SE")){
                app.lookup("grd1").visible = false;
            }else{
                app.lookup("grd1").visible = true;
            }
            
			//조회되었습니다. 테스트용. 테스트 끝나고 지우기
			util.Msg.notify(app, "INF-M001");
			app.lookup("cmnChartBar1").pushData();
		    app.lookup("grpData").redraw();
		}
	});
}

/**
 * 그리드의 visible 여부를 결정
 */
function grdVisible(seCn){
    if(seCn == "내재화" || seCn == "외현화"){
        app.lookup("cmnChartBar1").visible = true;
        app.lookup("grp2").visible = true;
        app.lookup("grp3").visible = false;
        
        if(!app.lookup("dsChart1").getValue(0, "AFTFCT_SCORE_AVG")){
            app.lookup("grd1").columnVisible(1, true);
            app.lookup("grd1").columnVisible(2, false);
        }else{
            app.lookup("grd1").columnVisible(1, false);
            app.lookup("grd1").columnVisible(2, true);
        }
        
    }else if(seCn == "위험요인"){
        app.lookup("cmnChartBar1").visible = false;
        app.lookup("grp2").visible = false;
        app.lookup("grp3").visible = true;
        
        if(!app.lookup("dsChart1").getValue(0, "AFTFCT_SCORE_AVG")){
            app.lookup("grd2").columnVisible(1, true);
            app.lookup("grd2").columnVisible(2, false);
            app.lookup("grd3").columnVisible(1, true);
            app.lookup("grd3").columnVisible(2, false);
        }else{
            app.lookup("grd2").columnVisible(1, false);
            app.lookup("grd2").columnVisible(2, true);
            app.lookup("grd3").columnVisible(1, false);
            app.lookup("grd3").columnVisible(2, true);
        }
    }else{
        app.lookup("grp2").visible = false;
    }
    app.lookup("grpData").redraw();
    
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










