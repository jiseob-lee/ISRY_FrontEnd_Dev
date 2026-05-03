/************************************************
 * @파일명 : srvcLnkRqstInsert.js
 * @프로그램명 :  
 * @작성자 : Kong.Moon.Soo
 * @작성일자: 2022. 4. 21. 오후 1:16:59
 * @수정로그 : 
 * [일자, 수정자] 내용 
 * - 수정 : 2022. 6. 20. Cha.Yoon.Hee
 ************************************************/

//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();

var msCrudType = "READ";

//=================================================================================
// [Function]
//================================================================================= 	

/**
 * 목록 데이터 조회 서브미션 호출
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doList(psStatus) {
    
    //var dsList3 = app.lookup("dsList3");
    
    //조회 서브미션 호출
    util.Submit.send(app, "subList", function(pbSuccess) {
        if (pbSuccess) {
            util.Control.redraw(app, "grpDef");
            
            if (psStatus == "save") {
                //갱신된 데이터가 조회되었습니다.
                util.Msg.notify(app, "INF-M005");
            } else {
                //조회되었습니다.
                util.Msg.notify(app, "INF-M001");
            }
        }
    });
}

/**
 * 상세 페이지 CRUD 권한 처리 
 * @param {"CREATE" | "READ" | "UPDATE"} psType CRUD Type
 */
function setDtlCrud(psType) {
    
    if (psType == "READ") {
        util.Control.setReadOnly(app, true, ["grpDef"]);
        util.Control.setEnable(app, false, ["btn1"]);
        util.Control.setVisible(app, false, ["btnSave", "btnRestore"]);
        util.Control.setVisible(app, true, ["btnUpdate", "btnDelete"]);
        
        msCrudType = "READ";
    } else {
        if (psType == "CREATE") {
            app.lookup("dmDefInfo").clear();
            msCrudType = "CREATE";
            
        } else if (psType == "UPDATE") {            
            msCrudType = "UPDATE";
        }
                
        util.Control.setReadOnly(app, false, ["grpDef"]);
        util.Control.setEnable(app, true, ["btn1"]);
        util.Control.setVisible(app, true, ["btnSave", "btnRestore"]);
        util.Control.setVisible(app, false, ["btnUpdate", "btnDelete"]);
    }
    
    util.Control.redraw(app, "grpDef");
}

//=================================================================================
// [Control Event Function]
//=================================================================================

/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(/* cpr.events.CEvent */ e){
    
    // 화면 구성시 필요한 데이터 조회
//    util.Submit.send(app, "subOnload", function(pbSuccess){
//        if(pbSuccess){
//            
//        }
//    });
    
}

/*
 * 루트 컨테이너에서 property-change 이벤트 발생 시 호출.
 * 앱의 속성이 변경될 때 발생하는 이벤트 입니다.
 */
function onBodyPropertyChange(e){
    if (e.property == "type") {
        if (e.newValue == "READ") {
            setDtlCrud("READ");
        } else if (e.newValue == "CREATE") {
            setDtlCrud("CREATE");
        }
    } else if (e.property == "data") {
        app.lookup("dmDefInfo").build(e.newValue);
    }
    
}

/*
 * "저장" 버튼(btnSave)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnSaveClick(e){
    var btnSave = e.control;
    
    alert("저장 되었습니다.");
    setDtlCrud("READ");
}

/*
 * "수정" 버튼(btnUpdate)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnUpdateClick(e){
    setDtlCrud("UPDATE");    
}

/*
 * "삭제" 버튼(btnDelete)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnDeleteClick(e){
    var btnDelete = e.control;
}
/*
 * "취소" 버튼(btnRestore)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnRestoreClick(/* cpr.events.CMouseEvent */ e){
    setDtlCrud("READ");
}

/*
 * "서비스선택" 버튼(btn1)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn1Click(e){
    /** 
     * @type cpr.controls.SearchInput
     */
    util.Dialog.open(app, "app/itgcm/pop/itgcm_sc_pop_005", "자원제공서비스 목록", 1024, 400, function(e){
        //콜백함수
        var dialog = e.control;
        var voReturnVal = dialog.returnValue;
        
//        if(!ValueUtil.isNull(voReturnVal)){
//            util.Grid.setCellValue(app, "grdSubList", "RESRCE_NO"     , voReturnVal["RESRCE_NO"]);
//            util.Grid.setCellValue(app, "grdSubList", "PVSN_RESRCE_NM", voReturnVal["PVSN_RESRCE_NM"]);
//        }
        
    });
    
}
