/************************************************
 * @파일명 : workEtxpyUntpcMng.js
 * @프로그램명 :  
 * @작성자 : Jeong.Won.Je
 * @작성일자: 2022. 2. 7. 오전 10:07:13
 * @수정로그 : 
 * [일자, 수정자] 내용 
 * -[2022. 6. 8, Kim MyeongHee] 디자인 수정
 ************************************************/

//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();

//=================================================================================
// [Function]
//================================================================================= 

/**
 * 목록 데이터 조회
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doList(psStatus, selectedYear) {
    
    var dsList = app.lookup('dsList');
    var _gridSelectRowIndex_ = 0;
       
    if( selectedYear != '' ) {
         
        _gridSelectRowIndex_ = dsList.getColumnData('CRTR_YR').indexOf(selectedYear);
        
    } 
          
    util.Submit.send(app, "subList", function(pbSuccess) {//조회 서브미션 호출 
        
        if ( pbSuccess ) {
             
            if ( psStatus == "save" ) {
                
                util.Msg.notify(app, "INF-M005");//갱신된 데이터가 조회되었습니다.
                util.Control.setReadOnly(app, true, ["grp2"]);    
                util.Control.setEnable(app, false, ["btn1"]);        
                
            } else { 
                
                util.Msg.notify(app, "INF-M001");//조회되었습니다.  
                util.Control.redraw(app, "grpData");
                 
            }     
              
            util.Grid.setFocusColumn(app, "grd1", "CRTR_YR", _gridSelectRowIndex_ );  
                
        }
        
    });    
    
}

/**
 * 데이터 저장 
 */
function doSave() {
    // 데이터셋의 변경 유무 Check
    //	
    //	// 그리드 내 컬럼 유효성 체크
    //	if (!util.validate(app, "grdId")) return false;
    //var voRowData = app.lookup("grd1")
    
    var dsList = app.lookup('dsList');
    var _isRowIdx_ = util.Grid.getIndex(app, "grd1");
    var _isModified_= false;
    var _msg_ = '';
           
    /*현재값*/
    var _crtrYr = app.lookup('dsList').getValue(_isRowIdx_, 'CRTR_YR');
    var _nightWorkUntpcAmt = app.lookup('dsList').getValue(_isRowIdx_, 'NIGHT_WORK_UNTPC_AMT');
    var _wikOvtimeUntpcAmt = app.lookup('dsList').getValue(_isRowIdx_, 'WIK_OVTIME_UNTPC_AMT');
    var _nightOvtimeUntpcAmt = app.lookup('dsList').getValue(_isRowIdx_, 'NIGHT_OVTIME_UNTPC_AMT');
     
    /*입력값*/  
    var ymdValue = app.lookup("ipb_CRTR_YR").value;
    var nightWorkValue = app.lookup("nbe_NIGHT_WORK_UNTPC_AMT").value;
    var wikOvtimeValue = app.lookup("nbe_WIK_OVTIME_UNTPC_AMT").value;
    var nightOvtimeValue = app.lookup("nbe_NIGHT_OVTIME_UNTPC_AMT").value;
    
    if (ymdValue == null || ymdValue.trim() == ""){
        util.Msg.notify(app, "년도를 선택해주세요"); 
        return false; 
        
    } else if (nightWorkValue == 0 || nightWorkValue.trim() == ""){
        util.Msg.notify(app, "야간근무수당 단가관리를 입력해주세요");
        return false;
        
    } else if (wikOvtimeValue == 0 || wikOvtimeValue.trim() == ""){
        util.Msg.notify(app, "주간 시간외 근무수당 단가를 입력해주세요");
        return false;
        
    } else if (nightOvtimeValue == 0 || nightOvtimeValue.trim() == ""){
        util.Msg.notify(app, "야간 시간외 근무수당 단가 관리를 입력해주세요");
        return false;
        
    }  
    
    if ( _nightWorkUntpcAmt == nightWorkValue && _wikOvtimeUntpcAmt == wikOvtimeValue && _nightOvtimeUntpcAmt == nightOvtimeValue ) {
        
        _isModified_ = true;
        
    }       
    
    if ( _isModified_ ) {    
           
        util.Msg.alert(app, "INF-M006");//변경된 내역이 없습니다.
        return false;           
               
    }
   
    if ( dsList.getColumnData('CRTR_YR').includes(ymdValue) && !ValueUtil.isNull(app.lookup('dsList').getValue(_isRowIdx_, 'CRTR_YR').trim()) ) {//현재 선택한 데이터가 있다면 
        
        _msg_ = "CRM-M001";        
                 
    } else if ( dsList.getColumnData('CRTR_YR').includes(ymdValue) && ValueUtil.isNull(app.lookup('dsList').getValue(_isRowIdx_, 'CRTR_YR').trim()) ) { 
        
        _msg_ = '선택하신 ' + ymdValue + '년도는 등록된 단가가 있습니다. 수정하시겠습니까?';   // 선택한 행인지 신규행인지 
        
    } else {   
         
        _msg_ = "CRM-M001";   
        
    } 
     
    util.Msg.confirm(app, _msg_ , null, function() {  //저장  
        // 저장 서브미션 호출
        util.Submit.send(app, "subSave", function(pbSuccess) {
            if (pbSuccess) {
                app.lookup("dmSearch").clear();
                doList("save", ymdValue);
            }
        });
    });   
}

/**
 * 상세 팝업 호출
 */
function openDetailPopup() {
    
    util.Dialog.open(app, "appId", "appTitle", 940, 760, function( /*cpr.events.CUIEvent*/ e) {
        
        /*
         * 다이얼로그 close 이벤트 핸들러(닫기 동작시 반환되는 값에 대한 처리)
         * 다이얼로그가 이미 닫혀진 상태이기 때문에 다이얼로그 관련 이벤트리스너는 발생하지 않습니다.
         */
        /**@type cpr.controls.Dialog*/
        var dialog = e.control;
        var returnValue = dialog.returnValue;
        
        /*
         * returnValue 처리
         * returnValue가 단일값을 경우 그대로 사용할 수 있으며, JSON 데이터일 경우 key값을 통해 value를 받을 수 있습니다. 
         */
        if (!ValueUtil.isNull(returnValue)) {
            
        }
         
    }, initValue);
}
//=================================================================================
// [Control Event Function]
//=================================================================================

/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad( /* cpr.events.CEvent */ e) {
    
    // 화면 구성시 필요한 데이터 조회
//    util.Submit.send(app, "subOnload", function(pbSuccess) {
//        if (pbSuccess) {
//            
//        } 
//    });
    util.Control.setReadOnly(app, true, ["grp2"]);    
    util.Control.setEnable(app, false, ["btn1"]);            
        
    doList();
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회버튼 클릭시 이벤트
 */
function onBtnSearchSearch( /* cpr.events.CUIEvent */ e) {
    
    // 그리드 데이터 변경사항 체크
    if (util.Grid.isModified(app, "grdId", "CRM")) {
        return false;
    }
    
    // 조회조건 유효성 체크
    if (!util.validate(app, "grpSearch")) return false;
    
    doList();
}

/*
 * "초기화" 버튼(btnReset)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnResetClick( /* cpr.events.CMouseEvent */ e) {
    
    util.DataMap.reset(app, "dmSearch");
    
}

/*
 * 그리드에서 cell-click 이벤트 발생 시 호출.
 * Grid의 Cell 클릭시 발생하는 이벤트.
 */
function onGrd1CellClick(e) {
    var grd1 = e.control;
    
    var voRowData = app.lookup("grd1").getSelectedRow().getRowData();
    
    app.lookup("ipb_CRTR_YR").value = voRowData.CRTR_YR;
    var num1 = voRowData.CRTR_YR;
        
    console.log("num1 [" + num1 + "]");
    if (num1 == "") app.lookup("ipb_CRTR_YR").enabled = true;
    else app.lookup("ipb_CRTR_YR").enabled = false;
    
    app.lookup("nbe_NIGHT_WORK_UNTPC_AMT").value = voRowData.NIGHT_WORK_UNTPC_AMT;
    app.lookup("nbe_WIK_OVTIME_UNTPC_AMT").value = voRowData.WIK_OVTIME_UNTPC_AMT;
    app.lookup("nbe_NIGHT_OVTIME_UNTPC_AMT").value = voRowData.NIGHT_OVTIME_UNTPC_AMT;
    //행선택 시 활성화
    util.Control.setReadOnly(app, false, ["grp2"]);     
    util.Control.setEnable(app, true, ["btn1"]);    
    
}

/*
 * "수정" 버튼(btn1)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn1Click(e) {
    var btn1 = e.control;
    console.log("onBtn1Click.........저장...");
    
    //    util.DataMap.setValue(app, "dmSearch", "CRTR_YR"                  , app.lookup("ipb_CRTR_YR").value);
    //    util.DataMap.setValue(app, "dmSearch", "NIGHT_WORK_UNTPC_AMT"     , app.lookup("nbe_NIGHT_WORK_UNTPC_AMT").value);
    //    util.DataMap.setValue(app, "dmSearch", "WIK_OVTIME_UNTPC_AMT"     , app.lookup("nbe_WIK_OVTIME_UNTPC_AMT").value);
    //    util.DataMap.setValue(app, "dmSearch", "NIGHT_OVTIME_UNTPC_AMT"   , app.lookup("nbe_NIGHT_OVTIME_UNTPC_AMT").value);
    
    // 저장
    util.Submit.send(app, "subSave", function(pbSuccess) {
        if (pbSuccess) {
            util.DataMap.reset(app, "dmSearch");
            app.lookup("ipb_CRTR_YR").value = ""
            app.lookup("nbe_NIGHT_WORK_UNTPC_AMT").value = "";
            app.lookup("nbe_WIK_OVTIME_UNTPC_AMT").value = "";
            app.lookup("nbe_NIGHT_OVTIME_UNTPC_AMT").value = "";
        }
    });
    
}

/*
 * 사용자 정의 컨트롤에서 beforeDelete 이벤트 발생 시 호출.
 * 삭제버튼 클릭전 호출 이벤트(행 삭제전에 체크할 비지니스 로직이 있는 경우 사용)
 */
function onComBtnGrid1BeforeDelete(e) {
    var comBtnGrid1 = e.control;
    var vnRowIdx = util.Grid.getIndex(app, "grd1");
    var voRowState = util.Grid.getRowState(app, "grd1", vnRowIdx); // 현재 선택한 로우의 상태값
    
    var voRowData = app.lookup("grd1").getSelectedRow().getRowData();
    
    e.preventDefault();
    
    if (ValueUtil.isNull(voRowData["CRTR_YR"])) {
        
        app.lookup("grd1").dataSet.realDeleteRow(vnRowIdx);
        
        util.Control.setReadOnly(app, true, ["grp2", "ipb_CRTR_YR"]);     
        util.Control.setEnable(app, false, ["btn1", "ipb_CRTR_YR"]);       
            
    } else {
        
        //삭제하시겠습니까 ?
        util.Msg.confirm(app, "CRM-M002", null, function() {
                        
            // 삭제
            util.Submit.send(app, "subDelete", function(pbSuccess) {
                if (pbSuccess) {
                    util.DataMap.reset(app, "dmSearch");
                    app.lookup("ipb_CRTR_YR").value = ""
                    app.lookup("nbe_NIGHT_WORK_UNTPC_AMT").value = "";
                    app.lookup("nbe_WIK_OVTIME_UNTPC_AMT").value = "";
                    app.lookup("nbe_NIGHT_OVTIME_UNTPC_AMT").value = "";
                    
                    doList("save");
                }
            });
            
        });
    }
}

/*
 * "저장" 버튼(btn1)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn1Click2(e){
    
    var btn1 = e.control; 
    doSave();  
    
}

/*   
 * 그리드에서 insert 이벤트 발생 시 호출. 
 * Grid의 행이 추가되었을 때 이벤트.
 */
function onGrd1Insert(e){
    var grd1 = e.control;
    grd1.getSelectedRowIndex();
             
    util.Control.setReadOnly(app, false, ["grp2", "ipb_CRTR_YR"]);     
    util.Control.setEnable(app, true, ["btn1", "ipb_CRTR_YR"]);      
     
    app.lookup("ipb_CRTR_YR").value = "";  
    app.lookup("nbe_NIGHT_WORK_UNTPC_AMT").value = "";
    app.lookup("nbe_WIK_OVTIME_UNTPC_AMT").value = "";
    app.lookup("nbe_NIGHT_OVTIME_UNTPC_AMT").value = "";
    
}
