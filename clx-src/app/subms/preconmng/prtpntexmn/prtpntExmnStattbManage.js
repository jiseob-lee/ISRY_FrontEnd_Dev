/************************************************
 * @파일명 : participantCheckingList.js
 * @프로그램명 :  
 * @작성자 : Lee.Seoung.Jae
 * @작성일자: 2022. 3. 10. 오전 9:20:25
 * @수정로그 : 
 * [일자, 수정자] 내용 
 ************************************************/

//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();

/** @type cpr.data.DataMap */
var userInfoMap = util.Auth.getUserInfo(app);
var userInfo = userInfoMap.getDatas();
var ioFlag = "R";

//=================================================================================
// [Function]
//================================================================================= 

/**
 * 목록 데이터 조회
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doList(psStatus) {
    
    //조회 서브미션 호출
    util.Submit.send(app, "subList", function(pbSuccess) {
        if (pbSuccess) {
            ioFlag = 'R';
            if (psStatus == "save") {
                //갱신된 데이터가 조회되었습니다.
                util.Msg.notify(app, "INF-M005");
            } else {
                //조회되었습니다.
                util.Msg.notify(app, "INF-M001");
            }
            app.lookup("grpData").redraw();
            
            app.lookup("cmb9").focus();
        }
    });
}


/**
 * 데이터 저장
 */
function doSave() {
    
    if (!util.Grid.isModified(app, "grdList", "MSG")) {
        // 데이터 변경사항이 없을시 "변경된 데이터가 없습니다" 출력
        return false;
    } else if (!util.validate(app, "grp1")) {
        // 그리드 내 컬럼 유효성 체크
        return false;
    } else {
        // 저장 서브미션 호출
        util.Submit.send(app, "subSave", function(pbSuccess) {
            if (pbSuccess) {
                app.lookup("btn4").visible = true;
                app.lookup("btn3").visible = false;
                app.lookup("btn6").visible = false;
                app.lookup("grdList").readOnly = true;
                
                doList("save");
            }
        });
    }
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
    util.Submit.send(app, "subOnload", function(pbSuccess) {
        if (pbSuccess) {
            onComBtnSearchClear(e);
        }
    });
}

/*
 * 사용자 정의 컨트롤에서 clear 이벤트 발생 시 호출.
 * 초기화 버튼 클릭시 이벤트
 */
function onComBtnSearchClear(e) {
    var comBtnSearch = e.control;
    
    util.DataMap.reset(app, "dmSearchParam");
    
    var cmbInst = app.lookup("cmb13");
    if (userInfo["INST_TYPE_SE_CD"] == '8') {
        cmbInst.selectItemByValue(userInfo["INST_NO"]);
        cmbInst.readOnly = true
    }
    
    app.lookup("cmb9").selectItemByValue(moment().format("YYYY"));

    if (app.lookup("cmb10").getItemCount() == 2)
        app.lookup("cmb10").selectItem(1);
//    util.ComUdcBtn.dispatchEvent(app, "btnSearch", "click");
    app.lookup("cmb2").selectItem(0);
    
    util.Control.redraw(app, "grpSearch");
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회 버튼 클릭시 이벤트
 */
function onComBtnSearchSearch2(e) {
    var comBtnSearch = e.control;
    
    // 조회조건 유효성 체크
    if (!util.validate(app, "grpSearch")) return false;
    
    if(ioFlag == 'U'){
        util.Msg.confirm(app, "현재까지 작성한 내용이 초기화됩니다. 조회하시겠습니까?", null, function(){
        	app.lookup("btn4").visible = true;
            app.lookup("btn3").visible = false;
            app.lookup("btn6").visible = false;
            app.lookup("grdList").readOnly = true;
            
            doList();
            
        }, function(){
            return false;
        },'알림', null, true);
        
    }else{
        doList();
    }
}

/*
 * "수정" 버튼(btn4)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn4Click(e) {
    var btn4 = e.control;
    
    if (userInfo["MDFCN_BUTTON_USE_YN"] != "Y") {
        util.Msg.alert(app, "수정 권한이 없습니다.");
        return;
    }
    
    ioFlag = 'U';
    
    app.lookup("btn4").visible = false;
    app.lookup("btn3").visible = true;
    app.lookup("btn6").visible = true;
    app.lookup("grdList").readOnly = false;
}

/*
 * "저장" 버튼(btn3)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn3Click(e) {
    var btn3 = e.control;
    
    util.Msg.confirm(app, "CRM-M001", null, function(){
    	ioFlag = 'R';
        doSave();
    }, null, '알림');
    
}

/*
 * "취소" 버튼(btn6)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn6Click(e) {
    var btn6 = e.control;
    
    app.lookup("btn4").visible = true;
    app.lookup("btn3").visible = false;
    app.lookup("btn6").visible = false;
    app.lookup("grdList").readOnly = true;
    
    ioFlag = 'R';
    
    util.ComUdcBtn.dispatchEvent(app, "btnSearch", "click");
    
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb9SelectionChange2(e){
    var cmb9 = e.control;
    if (app.lookup("cmb14").getItemCount() == 2){
        app.lookup("cmb14").selectItem(1);
    }else{
        app.lookup("cmb14").selectItem(0);
    }
    app.lookup("grdList").redraw();
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb13SelectionChange2(e){
    var cmb13 = e.control;
    if (app.lookup("cmb14").getItemCount() == 2){
        app.lookup("cmb14").selectItem(1);
    }else{
        app.lookup("cmb14").selectItem(0);
    }
    
    if (app.lookup("cmb10").getItemCount() == 2){
        app.lookup("cmb10").selectItem(1);
    }else{
        app.lookup("cmb10").selectItem(0);
    }
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb14SelectionChange(e){
    var cmb14 = e.control;
    app.lookup("cmb10").selectItem(0);
}
