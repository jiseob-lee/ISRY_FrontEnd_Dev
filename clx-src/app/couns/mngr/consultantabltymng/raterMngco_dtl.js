/************************************************
 * @파일명 : raterMngco_dtl.js
 * @프로그램명 :  
 * @작성자 : Jeong.Won.Je
 * @작성일자: 2022. 2. 15. 오후 2:40:19
 * @수정로그 : 
 * [일자, 수정자] 내용 
 ************************************************/
 
//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();

var sEvfoMngSn = ""; // 평가지관리일련번호
//=================================================================================
// [Function]
//================================================================================= 	

/**
 * 목록 데이터 조회 서브미션 호출
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doList(psStatus){
    
    //조회 서브미션 호출
    util.Submit.send(app, "subList", function(pbSuccess){
        if(pbSuccess) {
            if(psStatus == "save"){
                //갱신된 데이터가 조회되었습니다.
                util.Msg.notify(app, "INF-M005");
            }else{
                //조회되었습니다.
                util.Msg.notify(app, "INF-M001");
            }
        }
    });
}

/**
 * 데이터 저장 서브미션 호출
 */
function doSave(){
    
    // 데이터 변경사항이 없을시 "변경된 데이터가 없습니다" 출력
    if (!util.Grid.isModified(app, "grdId", "MSG")) return false;
    
    // 그리드 내 컬럼 유효성 체크
    if (!util.validate(app, "grdId")) return false;
    
    // 저장 서브미션 호출
    util.Submit.send(app, "subSave", function(pbSuccess){
        if(pbSuccess){
            doList("save");
        }
    });
}

//=================================================================================
// [Control Event Function]
//=================================================================================


/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(/* cpr.events.CEvent */ e){

    var voInitValue = app.getHostProperty("initValue");
    
    console.log("voInitValue 동료 ::::: " + voInitValue["EVFO_MNG_SN"]);
    
    if(voInitValue){
        var dmSearch = app.lookup("dmSearch");    
        dmSearch.setValue("EVFO_MNG_SN", voInitValue["EVFO_MNG_SN"]); // 평가지관리일련번호
        
        sEvfoMngSn = voInitValue["EVFO_MNG_SN"];
           
        // 조회 서브미션 호출
        util.Submit.send(app, "subMngrApraiMngCoList", function(pbSuccess){
            if(pbSuccess){
                //조회되었습니다.
//                util.Msg.notify(app, "INF-M001");
                
                util.Control.redraw(app, "grd1");
///////////////////////////////////////////////////////////////////////////////////////                
                // 조회 서브미션 호출
                util.Submit.send(app, "subMngrApraiMngCoResultList", function(pbSuccess){
                    if(pbSuccess){
                        //조회되었습니다.
                        util.Msg.notify(app, "INF-M001");
                        util.Control.redraw(app, "grd2");
                    }
                });
///////////////////////////////////////////////////////////////////////////////////////                
            }
        });
    }
    
}

/*
 * 탭 폴더에서 selection-change 이벤트 발생 시 호출.
 * Tab Item을 선택한 후에 발생하는 이벤트.
 */
function onTab1SelectionChange(e){
    var tab1 = e.control;
    
    console.log("tab1 111111111 ::::: " + util.Tab.getSelectedId(app, "tab1"));
    
    // 2022.11.22 이태호 추가
    if(util.Tab.getSelectedId(app, "tab1") == "2"){
       app.lookup("btn3").visible = false; 
    }else{
        app.lookup("btn3").visible = true;
    }
     
    var vaSelectedItem = tab1.getCheckedTabItems();
    console.log(vaSelectedItem);
    
    
}

/*
 * "저장" 버튼(btn3)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 * 저장버튼
 */
function onBtn3Click(e){
    var btn3 = e.control;
    
    var objGrd    = app.lookup("grd1");
    var arr = [];
    var vnRowData = objGrd.getSelectedRow().getRowData();
    arr.push(vnRowData);
    var oRow = objGrd.getSelectedRowIndex();
    
    var voDsMapList = app.lookup("dsMngrApraiMngCoList");
    
    console.log("sEvfoMngSn 000::::::::::: " + sEvfoMngSn);
    app.lookup("dmSearch").setValue("EVFO_MNG_SN", sEvfoMngSn);
//    app.lookup("dmSearch").setValue("APRAI_MNG_DTL_SN", sEvfoMngSn);  
    
    for(var i=0; i<oRow; i++){
        
        console.log("APRAI_MNG_DTL_SN 000::::::::::: " + voDsMapList.getValue(oRow, "APRAI_MNG_DTL_SN"));
        
        voDsMapList.setValue(i, "APRAI_MNG_DTL_SN1", voDsMapList.getValue(oRow, "APRAI_MNG_DTL_SN1"));
        voDsMapList.setValue(i, "APRAI_MNG_DTL_SN2", voDsMapList.getValue(oRow, "APRAI_MNG_DTL_SN2"));
        voDsMapList.setValue(i, "APRAI_MNG_DTL_SN3", voDsMapList.getValue(oRow, "APRAI_MNG_DTL_SN3"));
        voDsMapList.setValue(i, "APRAI_MNG_DTL_SN4", voDsMapList.getValue(oRow, "APRAI_MNG_DTL_SN4"));
        voDsMapList.setValue(i, "APRAI_MNG_DTL_SN5", voDsMapList.getValue(oRow, "APRAI_MNG_DTL_SN5"));
                        
        voDsMapList.setValue(i, "APRAI_ID1", voDsMapList.getValue(oRow, "CONSTT_ID1"));  
        voDsMapList.setValue(i, "APRAI_NM_ENCPT1", voDsMapList.getValue(oRow, "CONSTT_NM1"));
        voDsMapList.setValue(i, "APRAI_ID2", voDsMapList.getValue(oRow, "CONSTT_ID2"));  
        voDsMapList.setValue(i, "APRAI_NM_ENCPT2", voDsMapList.getValue(oRow, "CONSTT_NM2"));
        voDsMapList.setValue(i, "APRAI_ID3", voDsMapList.getValue(oRow, "CONSTT_ID3"));  
        voDsMapList.setValue(i, "APRAI_NM_ENCPT3", voDsMapList.getValue(oRow, "CONSTT_NM3"));
        voDsMapList.setValue(i, "APRAI_ID4", voDsMapList.getValue(oRow, "CONSTT_ID4"));  
        voDsMapList.setValue(i, "APRAI_NM_ENCPT4", voDsMapList.getValue(oRow, "CONSTT_NM4"));
        voDsMapList.setValue(i, "APRAI_ID5", voDsMapList.getValue(oRow, "CONSTT_ID5"));  
        voDsMapList.setValue(i, "APRAI_NM_ENCPT5", voDsMapList.getValue(oRow, "CONSTT_NM5"));
        
        voDsMapList.setValue(i, "EVL_GROUP_TYPE_SE_CD1", voDsMapList.getValue(oRow, "EVL_CD1"));
        voDsMapList.setValue(i, "EVL_GROUP_TYPE_SE_CD2", voDsMapList.getValue(oRow, "EVL_CD2"));
        voDsMapList.setValue(i, "EVL_GROUP_TYPE_SE_CD3", voDsMapList.getValue(oRow, "EVL_CD3"));
        voDsMapList.setValue(i, "EVL_GROUP_TYPE_SE_CD4", voDsMapList.getValue(oRow, "EVL_CD4"));
        voDsMapList.setValue(i, "EVL_GROUP_TYPE_SE_CD5", voDsMapList.getValue(oRow, "EVL_CD5"));
    }
    
    // 저장 서브미션 호출
    util.Submit.send(app, "subSaveMngrApraiMngCoList", function(pbSuccess){
        if(pbSuccess){
            util.Msg.notify(app, "INF-M000", "저장 되었습니다.");
        }
    });
   
    
}

/*
 * "닫기" 버튼(btn8)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 * 닫기버튼
 */
function onBtn8Click(e){
    var btn8 = e.control;
    
    app.close();
}
