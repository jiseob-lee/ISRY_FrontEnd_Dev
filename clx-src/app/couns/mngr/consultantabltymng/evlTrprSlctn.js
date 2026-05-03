/************************************************
 * @파일명 : evlTrprSlctn.js
 * @프로그램명 :  
 * @작성자 : Jeong.Won.Je
 * @작성일자: 2022. 2. 14. 오후 3:02:10
 * @수정로그 : 
 * [일자, 수정자] 내용 
 * - 디자인 : lee.sangtek 2022-06-14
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
    
    var voDsMapList = app.lookup("dsEvlTrprSlctnList");
    
//    for(var i=0; i<oRow; i++){
    for(var i=0; i<voDsMapList.getRowCount(); i++){    
        console.log("dsEvlTrprSlctnList ::::::::::: " + app.lookup("dsEvlTrprSlctnList").getValue(i, "CHK"));  
        
        
        voDsMapList.setValue(i, "CONSTT_ID", app.lookup("dsEvlTrprSlctnList").getValue(oRow, "USER_ID"));         
        voDsMapList.setValue(i, "EVFO_MNG_SN", app.lookup("dmSearch").getValue("EVFO_MNG_SN"));
   
    }
    
    // 데이터 변경사항이 없을시 "변경된 데이터가 없습니다" 출력
    if (!util.Grid.isModified(app, "grd1", "MSG")) return false;
    
    // 그리드 내 컬럼 유효성 체크
    if (!util.validate(app, "grd1")) return false;
    
    console.log("doSave ::::: " + app.lookup("dsEvlTrprSlctnList").getRowCount());
    
    // 저장 서브미션 호출
    util.Submit.send(app, "subEvlTrprSlctnInsert", function(pbSuccess){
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
    console.log("voInitValue 000 ::::: " + voInitValue["EVFO_MNG_SN"]);
    
    if(voInitValue){
        
        var dmSearch = app.lookup("dmSearch");    
        dmSearch.setValue("RLVT_YR", voInitValue["RLVT_YR"]);                   // 해당년도            
        dmSearch.setValue("EVL_TME_SE_CD", voInitValue["EVL_TME_SE_CD"]);       // 회차선택
        dmSearch.setValue("EVFO_MNG_SN", voInitValue["EVFO_MNG_SN"]);           // 평가지관리일련번호
        
        console.log("평가그룹 000 ::::: " + voInitValue["EVL_GROUP_SE_CD"]);
        
        if(voInitValue["EVL_GROUP_SE_CD"] == "관리자"){
            dmSearch.setValue("EVL_GROUP_SE_CD", "01");   // 평가그룹            
        }else if(voInitValue["EVL_GROUP_SE_CD"] == "동료 상담원"){            
            dmSearch.setValue("EVL_GROUP_SE_CD", "02");   // 평가그룹 
        }else if(voInitValue["EVL_GROUP_SE_CD"] == "본원 평가위원"){            
            dmSearch.setValue("EVL_GROUP_SE_CD", "03");   // 평가그룹 
        }
        
        console.log("평가그룹 111 ::::: " + dmSearch.getValue("EVL_GROUP_SE_CD"));
        
         // 조회 서브미션 호출
        util.Submit.send(app, "subEvlTrprSlctnList", function(pbSuccess){
            if(pbSuccess){    
                  
//                var objGrd    = app.lookup("grd1");
//                var arr = [];
//                var vnRowData = objGrd.getSelectedRow().getRowData();
//                arr.push(vnRowData);
//                var oRow = objGrd.getSelectedRowIndex(); 
//                
//                console.log("oRow ::::: " + oRow);                    
//                console.log("체크박스 111::::: " + app.lookup("dsEvlTrprSlctnList").getValue(oRow, "CHK"));
//                console.log("체크박스 000::::: " + app.lookup("dsEvlTrprSlctnList").getValue(oRow, "CHK"));
                                                            
                //조회되었습니다.
                util.Msg.notify(app, "INF-M001");
                util.Control.redraw(app, "grpData");
            }
        }); 
    }
}

/*
 * "저장" 버튼(btn3)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 * 저장버튼
 */
function onBtn3Click(e){
    var btn3 = e.control;
    
//    var vaChkIdxList = app.lookup("grd1").getCheckRowIndices();
//    console.log("vaChkIdxList ::::::::::: " + vaChkIdxList);
//    
//    var dsEvlList = app.lookup("dsEvlTrprSlctnList");    
//    for(var i in vaChkIdxList) {
//        
//    }
    
    util.Msg.confirm(app, "CRM-M001", null, function(){
        // 저장 하시겠습니까?
        doSave();       // 상세저장
    }, function(){
        
    }, "저장확인");  
}

/*
 * 그리드에서 row-check 이벤트 발생 시 호출.
 * Grid의 행 선택 컬럼(columnType=checkbox)이 체크 되었을 때 발생하는 이벤트.
 */
function onGrd1RowCheck(e){
    var grd1 = e.control;
    
    var vnRowIdx = e.rowIndex;
    var oDsList = app.lookup("dsEvlTrprSlctnList");
    
    console.log("vnRowIdx111::::: " + vnRowIdx);
    
    grd1.setCheckRowIndex(vnRowIdx, true);
    
    console.log("vnRowIdx222::::: " + vnRowIdx);
    
    oDsList.setValue(vnRowIdx, "chk", "1");
    
}

/*
 * 그리드에서 row-uncheck 이벤트 발생 시 호출.
 * Grid의 행 선택 컬럼(columnType=checkbox)이 체크 해제되었을 때 발생하는 이벤트.
 */
function onGrd1RowUncheck(e){
    var grd1 = e.control;
    
    var vnRowIdx = e.rowIndex;
    var oDsList = app.lookup("dsEvlTrprSlctnList");
    
    console.log("vnRowIdx333::::: " + vnRowIdx);
        
    oDsList.setValue(vnRowIdx, "chk", "0");   
    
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
