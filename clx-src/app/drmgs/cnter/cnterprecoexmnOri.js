/************************************************
 * @파일명 : cnterprecoexmn.js
 * @프로그램명 :  
 * @작성자 : Kim MyeongHee
 * @작성일자: 2022. 6. 13. 오전 10:23:24
 * @수정로그 : 
 * [일자, 수정자] 내용 
 * - 디자인 : Kim MyeongHee
 ************************************************/

//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();
var _last = [5, 3, 2, 8, 2, 5];
var userInfo = util.Auth.getUserInfo(app, "AGENCY_CONTACTS");
console.log("userInfo = " + userInfo);
var instNo = util.Auth.getUserInfo(app, "INST_NO");
console.log("instNo = " + instNo);
//=================================================================================
// [Function]
//================================================================================= 

/**
 * 목록 데이터 조회
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doList(psStatus) {
    
    //조회 서브미션 호출
    //	util.Submit.send(app, "subList", function(pbSuccess){
    //		if(pbSuccess) {
    //			if(psStatus == "save"){
    //				//갱신된 데이터가 조회되었습니다.
    //				util.Msg.notify(app, "INF-M005");
    //			}else{
    //				//조회되었습니다.
    //				util.Msg.notify(app, "INF-M001");
    //			}
    //		}
    //	});
}

/**
 * 데이터 저장
 */
function doSave() {
    
    // 데이터 변경사항이 없을시 "변경된 데이터가 없습니다" 출력
    if (!util.Grid.isModified(app, "grdId", "MSG")) return false;
    
    // 그리드 내 컬럼 유효성 체크
    if (!util.validate(app, "grdId")) return false;
    
    // 저장 서브미션 호출
    util.Submit.send(app, "subSave", function(pbSuccess) {
        if (pbSuccess) {
            doList("save");
        }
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
    //	util.Submit.send(app, "subOnload", function(pbSuccess){
    //		if(pbSuccess){
    //			
    //		}
    //	});
    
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

function initBtn(num) {
    //_last = [5, 3, 2, 8, 2, 5];
    for (var i = 0; i < _last[num - 1]; i++) {
        app.lookup('btn' + num + (i + 1)).enabled = true;
    }
}

/*
 * "Ⅰ-1. 센터 기본정보" 버튼(btn11)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn11Click(e) {
    var btn11 = e.control;
    grpVisible(1, 1, btn11);
}

function grpVisible(num1, num2, btn) {
    initBtn(num1);
    //_last = [5, 3, 2, 8, 2, 5];
    for (var i = 0; i < _last[num1 - 1]; i++) {
        if (num2 == (i + 1)) app.lookup('grp' + num1 + (i + 1)).visible = true;
        else app.lookup('grp' + num1 + (i + 1)).visible = false;
    }
    btn.enabled = false;
}

/*
 * "Ⅰ-2. 센터 운영형태" 버튼(btn12)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn12Click(e) {
    var btn12 = e.control;
    grpVisible(1, 2, btn12);
}

/*
 * "Ⅰ-3. 센터 설치 및 지정기관" 버튼(btn13)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn13Click(e) {
    var btn13 = e.control;
    grpVisible(1, 3, btn13);
}

/*
 * "Ⅰ-4. 시설규모" 버튼(btn14)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn14Click(e) {
    var btn14 = e.control;
    grpVisible(1, 4, btn14);
}

/*
 * "Ⅰ-5. 주변 인프라" 버튼(btn15)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn15Click(e) {
    var btn15 = e.control;
    grpVisible(1, 5, btn15);
}

/*
 * "Ⅱ-1. 센터장 기본정보" 버튼(btn21)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn21Click(e) {
    var btn21 = e.control;
    grpVisible(2, 1, btn21);
}

/*
 * "Ⅱ-2. 센터장 겸직/전임 여부" 버튼(btn22)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn22Click(e) {
    var btn22 = e.control;
    grpVisible(2, 2, btn22);
    
}

/*
 * "Ⅱ-3. 센터장 기타정보" 버튼(btn23)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn23Click(e) {
    var btn23 = e.control;
    grpVisible(2, 3, btn23);
    
}

/*
 * "Ⅲ-1. 팀장 기본정보" 버튼(btn31)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn31Click(e) {
    var btn31 = e.control;
    grpVisible(3, 1, btn31);
    app.lookup('btn3add').visible = false;
    
}

/*
 * "Ⅲ-2. 팀장 기타정보" 버튼(btn32)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn32Click(e) {
    var btn32 = e.control;
    grpVisible(3, 2, btn32);
    app.lookup('btn3add').visible = true;
    
}

/*
 * "Ⅳ-1. 종사자 기본정보" 버튼(btn41)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn41Click(e) {
    var btn41 = e.control;
    grpVisible(4, 1, btn41);
    app.lookup('btn4add').visible = true;
}

/*
 * "Ⅳ-2. 종사자 경력관련 정보" 버튼(btn42)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn42Click(e) {
    var btn42 = e.control;
    grpVisible(4, 2, btn42);
    app.lookup('btn4add').visible = true;
}

/*
 * "Ⅳ-3. 종사자 인건비" 버튼(btn43)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn43Click(e) {
    var btn43 = e.control;
    grpVisible(4, 3, btn43);
    app.lookup('btn4add').visible = true;
}

/*
 * "Ⅳ-4. 종사자 자격정보" 버튼(btn44)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn44Click(e) {
    var btn44 = e.control;
    grpVisible(4, 4, btn44);
    app.lookup('btn4add').visible = true;
}

/*
 * "Ⅳ-5. 꿈드림 프로그램 교육이수" 버튼(btn45)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn45Click(e) {
    var btn45 = e.control;
    grpVisible(4, 5, btn45);
    app.lookup('btn4add').visible = true;
}

/*
 * "Ⅳ-6. 법정의무교육 이수" 버튼(btn46)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn46Click(e) {
    var btn46 = e.control;
    grpVisible(4, 6, btn46);
    app.lookup('btn4add').visible = true;
}

/*
 * "Ⅳ-7. 종사자 이력현황" 버튼(btn47)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn47Click(e) {
    var btn47 = e.control;
    grpVisible(4, 7, btn47);
    app.lookup('btn4add').visible = true;
}

/*
 * "Ⅳ-8. 정규직 전환실적" 버튼(btn48)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn48Click(e) {
    var btn48 = e.control;
    grpVisible(4, 8, btn48);
    app.lookup('btn4add').visible = false;
}

/*
 * "Ⅴ-1. 학교밖청소년전용공간 기본정보" 버튼(btn51)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
// function onBtn51Click(e){
//     var btn51 = e.control;
//     grpVisible(5, 1, btn51);

// }

/*
 * "Ⅴ-2. 학교밖청소년전용공간 운영현황" 버튼(btn52)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
// function onBtn52Click(e){
//     var btn52 = e.control;
//     grpVisible(5, 2, btn52);

// }

/*
 * "Ⅵ-1. 분소 기본정보" 버튼(btn61)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn61Click(e) {
    var btn61 = e.control;
    grpVisible(6, 1, btn61);
    
}

/*
 * "Ⅵ-2. 분소 운영형태" 버튼(btn62)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn62Click(e) {
    var btn62 = e.control;
    grpVisible(6, 2, btn62);
    
}

/*
 * "Ⅵ-3. 분소 시설규모" 버튼(btn63)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn63Click(e) {
    var btn63 = e.control;
    grpVisible(6, 3, btn63);
    
}

/*
 * "Ⅵ-4. 분소 근무 종사자 수" 버튼(btn64)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn64Click(e) {
    var btn64 = e.control;
    grpVisible(6, 4, btn64);
    
}

/*
 * "Ⅵ-5. 분소 운영사유" 버튼(btn65)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn65Click(e) {
    var btn65 = e.control;
    grpVisible(6, 5, btn65);
    
}

/*
 * 그룹에서 before-draw 이벤트 발생 시 호출.
 * 그룹 컨텐츠가 그려지기 직전에 호출되는 이벤트 입니다. 내부 컨텐츠를 동적으로 구성하기위한 용도로만 사용됩니다.
 */
function onGrp1BeforeDraw(e) {
    console.log('===onGrp1BeforeDraw===');
    var grp1 = e.control;
    app.lookup('btn11').enabled = true;
    app.lookup('btn11').click();
}

/*
 * 그룹에서 before-draw 이벤트 발생 시 호출.
 * 그룹 컨텐츠가 그려지기 직전에 호출되는 이벤트 입니다. 내부 컨텐츠를 동적으로 구성하기위한 용도로만 사용됩니다.
 */
function onGrp2BeforeDraw(e) {
    console.log('===onGrp2BeforeDraw===');
    var grp2 = e.control;
    app.lookup('btn21').enabled = true;
    app.lookup('btn21').click();
}

/*
 * 그룹에서 before-draw 이벤트 발생 시 호출.
 * 그룹 컨텐츠가 그려지기 직전에 호출되는 이벤트 입니다. 내부 컨텐츠를 동적으로 구성하기위한 용도로만 사용됩니다.
 */
function onGrp3BeforeDraw(e) {
    console.log('===onGrp3BeforeDraw===');
    var grp3 = e.control;
    app.lookup('btn31').enabled = true;
    app.lookup('btn31').click();
}

/*
 * 그룹에서 before-draw 이벤트 발생 시 호출.
 * 그룹 컨텐츠가 그려지기 직전에 호출되는 이벤트 입니다. 내부 컨텐츠를 동적으로 구성하기위한 용도로만 사용됩니다.
 */
function onGrp4BeforeDraw(e) {
    console.log('===onGrp4BeforeDraw===');
    var grp4 = e.control;
    app.lookup('btn41').enabled = true;
    app.lookup('btn41').click();
}

/*
 * 그룹에서 before-draw 이벤트 발생 시 호출.
 * 그룹 컨텐츠가 그려지기 직전에 호출되는 이벤트 입니다. 내부 컨텐츠를 동적으로 구성하기위한 용도로만 사용됩니다.
 */
function onGrp5BeforeDraw(e) {
    console.log('===onGrp5BeforeDraw===');
    var grp5 = e.control;
    app.lookup('btn51').enabled = true;
    app.lookup('btn51').click();
}

/*
 * 그룹에서 before-draw 이벤트 발생 시 호출.
 * 그룹 컨텐츠가 그려지기 직전에 호출되는 이벤트 입니다. 내부 컨텐츠를 동적으로 구성하기위한 용도로만 사용됩니다.
 */
function onGrp6BeforeDraw(e) {
    console.log('===onGrp6BeforeDraw===');
    var grp6 = e.control;
    app.lookup('btn61').enabled = true;
    app.lookup('btn61').click();
}

/*
 * "추가" 버튼(btn4add)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn4addClick( /* cpr.events.CMouseEvent */ e) {
    /** 
     * @type cpr.controls.Button
     */
    var btn4add = e.control;
    
}

function drawGrp() {
    // UI Configuration
    var group_1 = new cpr.controls.Container("");
    group_1.fieldLabel = "세부내용";
    group_1.style.setClasses(["form-box"]);
    // Layout
    var formLayout_1 = new cpr.controls.layouts.FormLayout();
    formLayout_1.topMargin = "4px";
    formLayout_1.rightMargin = "4px";
    formLayout_1.bottomMargin = "4px";
    formLayout_1.leftMargin = "4px";
    formLayout_1.horizontalSpacing = "10px";
    formLayout_1.verticalSpacing = "8px";
    formLayout_1.horizontalSeparatorWidth = 1;
    formLayout_1.verticalSeparatorWidth = 1;
    formLayout_1.setColumns(["250px", "1fr"]);
    formLayout_1.setRows(["25px", "25px", "25px", "25px", "25px"]);
    formLayout_1.setUseRowShade(0, true);
    group_1.setLayout(formLayout_1);
    (function(container) {
        var output_1 = new cpr.controls.Output("optSe21");
        output_1.value = "구분";
        output_1.style.setClasses(["label"]);
        output_1.style.css({
            "padding-top": "0px",
            "padding-left": "0px",
            "padding-bottom": "0px",
            "text-align": "center",
            "padding-right": "0px"
        });
        container.addChild(output_1, {
            "colIndex": 0,
            "rowIndex": 0
        });
        var output_2 = new cpr.controls.Output("optPrvuseSpceInsti");
        output_2.value = "① 전용공간설치여부";
        container.addChild(output_2, {
            "colIndex": 0,
            "rowIndex": 1
        });
        var comboBox_1 = new cpr.controls.ComboBox("cmbPrvuseSpceInsti");
        comboBox_1.fieldLabel = "세부내용 전용공간설치여부";
        comboBox_1.placeholder = "설치여부 선택";
        comboBox_1.bind("value").toDataSet(app.lookup("ds1"), "column1", 0);
        (function(comboBox_1) {
            comboBox_1.addItem(new cpr.controls.Item("현 센터 내 설치", "value1"));
            comboBox_1.addItem(new cpr.controls.Item("이전하기 전 센터에 설치", "value2"));
            comboBox_1.addItem(new cpr.controls.Item("미설치", "value3"));
        })(comboBox_1);
        container.addChild(comboBox_1, {
            "colIndex": 1,
            "rowIndex": 1,
            "horizontalAlign": "left",
            "width": 200
        });
        var output_3 = new cpr.controls.Output("optPrvuseSpceSprt");
        output_3.value = "② 전용공간지원기관";
        container.addChild(output_3, {
            "colIndex": 0,
            "rowIndex": 2
        });
        var comboBox_2 = new cpr.controls.ComboBox("cmbPrvuseSpceSprt");
        comboBox_2.fieldLabel = "세부내용 전용공간지원기관";
        comboBox_2.placeholder = "지원기관 선택";
        comboBox_2.bind("value").toDataSet(app.lookup("ds1"), "column2", 0);
        (function(comboBox_2) {
            comboBox_2.addItem(new cpr.controls.Item("렛츠런재단", "value1"));
            comboBox_2.addItem(new cpr.controls.Item("여성가족부", "value2"));
            comboBox_2.addItem(new cpr.controls.Item("지자체", "value3"));
            comboBox_2.addItem(new cpr.controls.Item("기타", "value4"));
        })(comboBox_2);
        container.addChild(comboBox_2, {
            "colIndex": 1,
            "rowIndex": 2,
            "horizontalAlign": "left",
            "width": 200
        });
        var output_4 = new cpr.controls.Output("optSprtInstEtc");
        output_4.value = "③ 지원기관(기타)";
        container.addChild(output_4, {
            "colIndex": 0,
            "rowIndex": 3
        });
        var inputBox_1 = new cpr.controls.InputBox("ipbSprtInstEtc");
        inputBox_1.fieldLabel = "세부내용 지원기관";
        inputBox_1.placeholder = "직접 입력";
        inputBox_1.bind("value").toDataSet(app.lookup("ds1"), "column3", 0);
        container.addChild(inputBox_1, {
            "colIndex": 1,
            "rowIndex": 3
        });
        var output_5 = new cpr.controls.Output("optIagrteYmd");
        output_5.value = "④ 전용공간개소일";
        container.addChild(output_5, {
            "colIndex": 0,
            "rowIndex": 4
        });
        var dateInput_1 = new cpr.controls.DateInput("dtiIagrteYmd");
        dateInput_1.fieldLabel = "세부내용 전용공간개소일";
        dateInput_1.bind("value").toDataSet(app.lookup("ds1"), "column4", 0);
        container.addChild(dateInput_1, {
            "colIndex": 1,
            "rowIndex": 4,
            "horizontalAlign": "left",
            "width": 105
        });
        var button_1 = new cpr.controls.Button("btnDel9");
        button_1.value = "삭제";
        button_1.style.setClasses(["btn-gray"]);
        container.addChild(button_1, {
            "colIndex": 1,
            "rowIndex": 0,
            "horizontalAlign": "right"
        });
    })(group_1);
    app.lookup("grpExmnPrvson49").addChild(group_1, {
        "autoSize": "height",
        "width": "1144px",
        "height": "167px"
    });
}

/*
 * "추가" 버튼(btn5add)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn5addClick(/* cpr.events.CMouseEvent */ e){
    /** 
     * @type cpr.controls.Button
     */
    var btn5add = e.control;
    
    drawGrp();
}
