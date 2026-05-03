/************************************************
 * @파일명 : test.js
 * @프로그램명 :  
 * @작성자 : Lee.Sung.Woo
 * @작성일자: 2022. 5. 18. 오후 3:36:01
 * @수정로그 : 
 * [일자, 수정자] 내용 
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
function doList(psStatus) {
    
    //조회 서브미션 호출
    util.Submit.send(app, "subList", function(pbSuccess) {
        app.lookup("cmb3").focus();
        if (pbSuccess) {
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
 * 사업연도와 서비스실행사업에 따른 기관 콤보데이터 필터설정
 */
function setCmbInstFilter() {
    var cmb3 = app.lookup("cmb3").value;
    var voDsOperInst = app.lookup("dsInst");
    if (cmb3 == '') {
        voDsOperInst.forEachOfUnfilteredRows(function(row) {
            
            row.setValue("FILTER", 'N');
        });
    } else {
        voDsOperInst.forEachOfUnfilteredRows(function(row) {
            var filter = false;
            var bizYrArr = row.getValue("BIZ_YR").split('|');
            
            for (var idx = 1; idx < bizYrArr.length; idx++) {
                var bizYr = bizYrArr[idx];
                if (bizYr == cmb3 || cmb3 == '')
                    filter = true;
            }
            
            if (filter)
                row.setValue("FILTER", 'Y');
            else
                row.setValue("FILTER", 'N');
        });
    }
    
    var cmb1 = app.lookup("cmb1");
    
    if (cmb1.getItemCount() == 2)
        cmb1.selectItem(1);
    else if (!cmb1.findItem({
            value: cmb1.value
        }))
        cmb1.selectItem(0);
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
            
            onBtnResetClick(e);
            
        }
    });
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회버튼 클릭시 이벤트
 */
function onBtnSearchSearch( /* cpr.events.CUIEvent */ e) {
    //    if (!util.validate(app, "grpSearch")) return false;
    var cmb3 = app.lookup("cmb3").value
    if (cmb3 == '') {
        util.Msg.alert(app, "WRN-M001", "사업연도");
        return false;
    }
    
    var cmb1 = app.lookup("cmb1").value
    if (cmb1 == '') {
        util.Msg.alert(app, "WRN-M001", "기관");
        return false;
    }
    
    doList();
}

/*
 * "초기화" 버튼(btnReset)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnResetClick( /* cpr.events.CMouseEvent */ e) {
    
    util.DataMap.reset(app, "dmSearch");
    
    var cmbBizYr = app.lookup("cmb3");
    if (cmbBizYr.getItemByValue(moment().year()))
        cmbBizYr.selectItemByValue(moment().year());
    
    util.Control.redraw(app, "grpSearch");
    app.lookup("cmb3").focus();
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb1SelectionChange(e) {
    var cmb2 = app.lookup("cmb2");
    if (cmb2.getItemCount() == 2)
        cmb2.selectItem(1);
    else if (!cmb2.findItem({
            value: cmb2.value
        }))
        cmb2.selectItem(0);
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb3SelectionChange(e) {
    setCmbInstFilter();
    
    var cmb2 = app.lookup("cmb2");
    if (cmb2.getItemCount() == 2)
        cmb2.selectItem(1);
    else if (!cmb2.findItem({
            value: cmb2.value
        }))
        cmb2.selectItem(0);
}