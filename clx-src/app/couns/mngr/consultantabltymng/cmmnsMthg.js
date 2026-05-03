/************************************************
 * @파일명 : cmmnsMthg.js
 * @프로그램명 :  
 * @작성자 : Jeong.Won.Je
 * @작성일자: 2022. 2. 14. 오후 3:51:37
 * @수정로그 : 
 * [일자, 수정자] 내용
 * - 수정 : 2022. 6. 15. Cha.Yoon.Hee 
 ************************************************/
 
//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();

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
    
    var objGrd    = app.lookup("grd1");
    var arr = [];
    var vnRowData = objGrd.getSelectedRow().getRowData();
    arr.push(vnRowData);
    var oRow = objGrd.getSelectedRowIndex();
    
    var voDsMapList = app.lookup("dsEvlTrprChcList");
    
//    for(var i=0; i<oRow; i++){
    for(var i=0; i<voDsMapList.getRowCount(); i++){     
        
//        console.log("oRow ::::::::::: " + i);
        
        console.log("체크체크체크 ::::::::::: " + app.lookup("dsEvlTrprChcList").getValue(i, "CHK")); 
//        console.log("FLNM_ENCPT ::::::::::: " + app.lookup("dsEvlTrprChcList").getValue(i, "FLNM_ENCPT"));
        
        voDsMapList.setValue(i, "EVFO_MNG_SN", app.lookup("dmSearch").getValue("EVFO_MNG_SN"));
        voDsMapList.setValue(i, "EVL_TRPR_SLCTN_SN", app.lookup("dsEvlTrprChcList").getValue(i, "EVL_TRPR_SLCTN_SN"));         
        voDsMapList.setValue(i, "CONSTT_ID", app.lookup("dsEvlTrprChcList").getValue(i, "CONSTT_ID"));
        voDsMapList.setValue(i, "FLNM_ENCPT", app.lookup("dsEvlTrprChcList").getValue(i, "FLNM_ENCPT"));
        voDsMapList.setValue(i, "EVL_GROUP_TYPE_SE_CD", app.lookup("dsEvlTrprChcList").getValue(i, "EVL_GROUP_TYPE_SE_CD"));
    }
    
    // 데이터 변경사항이 없을시 "변경된 데이터가 없습니다" 출력
    if (!util.Grid.isModified(app, "grd1", "MSG")) return false;
    
    // 그리드 내 컬럼 유효성 체크
    if (!util.validate(app, "grd1")) return false;
    
    console.log("doSave ::::: " + app.lookup("dsEvlTrprChcList").getRowCount());
    
    // 저장 서브미션 호출
    util.Submit.send(app, "subEvlTrprChcInsert", function(pbSuccess){
        if(pbSuccess){
            util.Msg.notify(app, "INF-M000", "등록 되었습니다.");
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
    
    if(voInitValue){
        
        var dmSearch = app.lookup("dmSearch");    
        dmSearch.setValue("EVFO_MNG_SN", voInitValue["EVFO_MNG_SN"]);                       
        dmSearch.setValue("APRAI_MNG_DTL_SN", voInitValue["APRAI_MNG_DTL_SN"]);       
        dmSearch.setValue("APRAI_ID", voInitValue["APRAI_ID"]);           
        dmSearch.setValue("APRAI_ID", voInitValue["APRAI_ID"]);                       
        dmSearch.setValue("APRAI_NM_ENCPT", voInitValue["APRAI_NM_ENCPT"]);       
        dmSearch.setValue("EVL_GROUP_TYPE_SE_CD", voInitValue["EVL_GROUP_TYPE_SE_CD"]); 
        
        console.log("EVL_GROUP_TYPE_SE_CD 000 ::::: " + voInitValue["EVL_GROUP_TYPE_SE_CD"]);
        
         // 조회 서브미션 호출
        util.Submit.send(app, "subEvlTrprChcList", function(pbSuccess){
            if(pbSuccess){    
                //조회되었습니다.
                util.Msg.notify(app, "INF-M001");
                util.Control.redraw(app, "grpData");
            }
        }); 
    }
}

/*
 * 그리드에서 row-check 이벤트 발생 시 호출.
 * Grid의 행 선택 컬럼(columnType=checkbox)이 체크 되었을 때 발생하는 이벤트.
 */
function onGrd1RowCheck(e){
    var grd1 = e.control;
    
    var vnRowIdx = e.rowIndex;
    var oDsList = app.lookup("dsEvlTrprChcList");
    
//    grd1.setCheckRowIndex(vnRowIdx, true);
        
    oDsList.setValue(vnRowIdx, "chk", "1");
}

/*
 * 그리드에서 row-uncheck 이벤트 발생 시 호출.
 * Grid의 행 선택 컬럼(columnType=checkbox)이 체크 해제되었을 때 발생하는 이벤트.
 */
function onGrd1RowUncheck(e){
    var grd1 = e.control;
    
    var vnRowIdx = e.rowIndex;
    var oDsList = app.lookup("dsEvlTrprChcList");
    
//    oDsList.setValue(vnRowIdx, "CHK", "false");  
    oDsList.setValue(vnRowIdx, "chk", "0");
    
}

/*
 * "닫기" 버튼(btn53)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 * 닫기버튼
 */
function onBtn53Click(e){
    var btn53 = e.control;
    
    app.close();
    
}

/*
 * "저장" 버튼(btn48)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 * 저장 버튼
 */
function onBtn48Click(e){
    var btn48 = e.control;
    
    util.Msg.confirm(app, "CRM-M001", null, function(){
        // 저장 하시겠습니까?
        doSave();       // 상세저장
    }, function(){
        
    }, "저장확인")
    
}
