/************************************************
 * @파일명 : SurvshtResultCrtrPopup.js
 * @프로그램명 :  
 * @작성자 : TaesooSong
 * @작성일자: 2022. 6. 8. 오후 4:16:55
 * @수정로그 : 
 * [일자, 수정자] 내용 
 ************************************************/

var util = createCommonUtil();
/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(e){
    var initValue = app.getHostProperty("initValue");
    
    var dmSrvyDtl = app.lookup("dmSrvyDtl");
    
    dmSrvyDtl.setValue("QUSTNB_MNG_NO", initValue["QUSTNB_MNG_NO"]);
    dmSrvyDtl.setValue("QUSTNB_TMPT_MNG_NO", initValue["QUSTNB_TMPT_MNG_NO"]);
    
    if (null == initValue["RELM_SQNCE"]) {
        app.lookup("grpSearch").visible = true;
    } else {
        app.lookup("grpSearch").visible = false;
        dmSrvyDtl.setValue("RELM_SQNCE", initValue["RELM_SQNCE"]);
        dmSrvyDtl.setValue("RESULT_CRTR_SE_CD", initValue["RESULT_CRTR_SE_CD"]);
        dmSrvyDtl.setValue("GRDNG_RELM_SE_NM", initValue["GRDNG_RELM_SE_NM"]);
    }
    
    console.log("QUSTNB_MNG_NO", initValue["QUSTNB_MNG_NO"]);
    util.Submit.send(app, "subOnLoad", function(pbSuccess) {
        if (pbSuccess) {
            //검색조건 공통코드조회
            doList();
        }
    });
}

function doList() {
    util.Submit.send(app, "subList", function(pbSuccess) {
        if (pbSuccess) {
            if (pbSuccess == "save") {
                //갱신된 데이터가 조회되었습니다.
                util.Msg.notify(app, "INF-M005");
            } else {
                //조회되었습니다.
                util.Msg.notify(app, "INF-M001");
            }
        }
    });
}

/*
 * "선택" 버튼(btn1)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn1Click(e){
    var btn1 = e.control;
    
    var vaCheckRows = app.lookup("grdList").getCheckRowIndices();
    var dmSrvyDtl = app.lookup("dmSrvyDtl");
    
    if (null == app.lookup("cmbSrchCnd").value) {
        util.Msg.alert(app, "결과기준구분코드를 선택해 주세요.");
        return;
    }
    // 영역 생성 시 항목 선택 필수.
    if (vaCheckRows.length == 0) {
        util.Msg.alert(app, "영역을 선택해주세요.");
        return;
    }
    var vaRowData = [];
    
    console.log("data Check", dmSrvyDtl.getValue("RELM_SQNCE"));
    if (null == dmSrvyDtl.getValue("RELM_SQNCE") || "" == dmSrvyDtl.getValue("RELM_SQNCE")) {
        var cmbSrchCnd = app.lookup("cmbSrchCnd");
        var resultText = cmbSrchCnd.text;
        var resultValue = cmbSrchCnd.value;
        
        console.log("resultText", resultText);
        console.log("resultValue", resultValue);
        
        vaCheckRows.forEach(function(idx){
            var voRowData = app.lookup("grdList").getRow(idx).getRowData();
            vaRowData.push(voRowData);
        });
        
        var object = {
            rowDatas : vaRowData,
            resultNm : resultText,
            resultValue : resultValue
        }
    } else {
        var vaCheckRows = app.lookup("grdList").getCheckRowIndices();
        
        vaCheckRows.forEach(function(idx) {
           var voRowData = app.lookup("grdList").getRow(idx).getRowData();
           
           voRowData["RELM_SQNCE"] = dmSrvyDtl.getValue("RELM_SQNCE");
           voRowData["RESULT_CRTR_SE_CD"] = dmSrvyDtl.getValue("RESULT_CRTR_SE_CD");
           voRowData["GRDNG_RELM_SE_NM"] = dmSrvyDtl.getValue("GRDNG_RELM_SE_NM");
           
           vaRowData.push(voRowData);
        });
        
        var object = {
            rowDatas : vaRowData
        } 
            
    }
    
    app.close(object);
}

/*
 * "닫기" 버튼(btn2)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn2Click(e){
    var btn2 = e.control;
    
    app.close();
}
