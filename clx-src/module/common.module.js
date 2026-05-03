/************************************************
 * common.module.js
 * 
 * 위기청소년 통합시스템 공통모듈
 * 각 화면에 대한 그리드/폼 변경 내역체크, 유효성 검증, 메뉴 정보, 사용자 정보 및 필수적인 공통 함수들을 제공
 * version 1.0 You Minsang
 ************************************************/
function AppKit() {
    var extension = cpr.core.Module.require("module/extension");
    
    this._activeLoadMask = null;
    this._activeSubmission = [];
    
    this.Validator = new Validator(this);
    this.Auth = new AppAuthKit(this);
    this.Msg = new extension.MsgKit(this);
    this.Dialog = new extension.DialogKit(this);
    this.Group = new extension.GroupKit(this);
    this.Control = new extension.ControlKit(this);
    this.SelectCtl = new extension.SelectKit(this);
    this.Tree = new extension.TreeKit(this);
    this.Tab = new extension.TabKit(this);
    this.DataSet = new extension.DataSetKit(this);
    this.DataMap = new extension.DataMapKit(this);
    this.Grid = new extension.GridKit(this);
    this.FreeForm = new extension.FreeFormKit(this);
    this.Submit = new extension.SubmissionKit(this);
    this.EmbApp = new extension.EmbeddedAppKit(this);
    this.MDI = new extension.MDIKit(this);
    this.ComUdcBtn = new extension.ComUdcBtnKit(this);
    this.AppStack = new extension.AppStackKit(this);
    this.File = new extension.FileKit(this);
    
};

// 프론트 새로고침시 즉시반영을위한 appcache 사용x(오픈시점에 불필요시 제거, 개발자를 위한요소)
cpr.core.AppConfig.INSTANCE.getEnvConfig().setValue("appcache", false);

/**
 * 컨트롤 기본 속성값 지정(오픈시 defaults.js 적용)
 */
var conf = cpr.core.AppConfig.INSTANCE;
conf.setEnvValue("useCustomScrollbar", true); // 커스텀 스크롤
conf.setValue("controls.grid.noDataMessage", "조회된 내역이 없습니다.");
conf.setValue("controls.grid.clickMode", "edit");
conf.setValue("controls.grid.autoFit", "none");
conf.setValue("controls.grid.resizeableColumns", "all");
conf.setValue("controls.output.unselectable", false);
// 파일 업로드
conf.setValue("controls.fileupload.limitFileSizeUnit", "mb");
conf.setValue("controls.fileupload.limitFileSize", 500);
conf.setValue("controls.fileupload.maxFileCount", 10);
// 라디오버튼
conf.setValue("controls.radiobutton.colCount", -1);
conf.setValue("controls.radiobutton.horizontalSpacing", 10);
conf.setValue("controls.radiobutton.fixedWidth", false);
// 체크박스그룹
conf.setValue("controls.checkboxgroup.colCount", -1);
conf.setValue("controls.checkboxgroup.horizontalSpacing", 10);
conf.setValue("controls.checkboxgroup.fixedWidth", false);

var acceptFile = ".jpg, .png, .gif, .jpeg, .tif, .tiff, .jfif, .bmp, .txt, .hwp, .hwpx, .docx, .doc, .docm," +
    " .ppt, .pptx, .pptm, .pps, .ppsx, .xls, .xlsx, .xlsm, .xlam, .xla, .psd, .pdf, .ods, .ogg," +
    " .mp4, .avi, .wmv, .zip, .rar, .tar, .7z, .tbz, .tgz, .lzh, .gz, .ai";
conf.setValue("controls.fileupload.extensions", acceptFile);
conf.setValue("controls.fileinput.acceptFile", acceptFile);

// 링크 콤보박스
conf.setValue("controls.linkedcombobox.space", "5px");
/**
 * 화면에 LoadMask 출력
 * 비동기 서브미션 호출시 화면에 로딩 이미지 출력
 * @param {cpr.core.AppInstance} app 앱인스턴스
 * @param {String} maskType?
 */
AppKit.prototype.showLoadMask = function(app, maskType) {
    var isPopup = false;
    if (app.getHost() && app.getHost().modal === true) {
        isPopup = true;
    }
    this.hideLoadMask(app);
    
    if (app.isUDCInstance()) {
        app = app.getHostAppInstance();
    }
    
    var showConstraint = {
        "position": "absolute",
        "top": "0",
        "bottom": "0",
        "left": "0",
        "right": "0"
    };
    showConstraint = this.wrapConstraints(app, showConstraint);
    
    //var container = isPopup ? app.getContainer() : app.getRootAppInstance().getContainer();
    var container = app.getContainer();
    var layout = container.getLayout();
    
    var loadmask = container.getAppInstance().lookup("__loadmask__");
    
    if (maskType == "pro") {
        loadmask = container.getAppInstance().lookup("__loadmask_pro__");
        if (loadmask) {
            container.replaceConstraint(loadmask, showConstraint);
        } else {
            loadmask = new udc.com.loadmaskprogress("__loadmask_pro__");
            if (layout instanceof cpr.controls.layouts.FormLayout) {
                container.floatControl(loadmask, showConstraint);
            } else {
                container.addChild(loadmask, showConstraint);
            }
            container.getAppInstance().register(loadmask);
        }
        loadmask.module.start();
    } else {
        loadmask = container.getAppInstance().lookup("__loadmask__");
        try {
            
            if (loadmask) {
                if (layout instanceof cpr.controls.layouts.FormLayout) {
                    app.floatControl(loadmask, showConstraint);
                } else {
                    container.replaceConstraint(loadmask, showConstraint);
                }
            } else {
                loadmask = new udc.com.loadmask("__loadmask__");
                
                if (layout instanceof cpr.controls.layouts.FormLayout) {
                    container.floatControl(loadmask, showConstraint);
                } else {
                    container.addChild(loadmask, showConstraint);
                }
                container.getAppInstance().register(loadmask);
            }
        } catch (ex) {
            showConstraint = null;
        }
    }
    
    try {
        if (loadmask) {
            if (layout instanceof cpr.controls.layouts.FormLayout ||
                layout instanceof cpr.controls.layouts.VerticalLayout) {
                app.floatControl(loadmask, showConstraint);
            } else {
                container.replaceConstraint(loadmask, showConstraint);
            }
        } else {
            
            //loadmask = this._loadMaskUdc;
            loadmask = new udc.com.loadmask("__loadmask__");
            
            if (layout instanceof cpr.controls.layouts.FormLayout ||
                layout instanceof cpr.controls.layouts.VerticalLayout) {
                app.floatControl(loadmask, showConstraint);
            } else {
                container.addChild(loadmask, showConstraint);
            }
            container.getAppInstance().register(loadmask);
        }
    } catch (ex) {
        showConstraint = null;
    }
    
    this._activeLoadMask = loadmask;
};

/**
 * LoadMask를 감춤
 * @param {cpr.core.AppInstance} app 앱인스턴스
 */
AppKit.prototype.hideLoadMask = function(app) {
    
    if (this._activeLoadMask) {
        if (this._activeLoadMask.module && this._activeLoadMask.module.end) {
            this._activeLoadMask.module.end();
        }
        var hideConstraint = {
            "position": "absolute",
            "top": "-1px",
            "left": "-1px",
            "width": "1px",
            "height": "1px"
        };
        
        //앱 객체가 사라진 경우... ROOT앱을 기본으로 하여 처리
        if (app == null || app.getRootAppInstance() == null) {
            app = this.getMainApp();
        } else {
            if (app.isUDCInstance()) {
                app = app.getHostAppInstance();
            }
        }
        
        var isPopup = false;
        if (app.getHost() && app.getHost().modal === true) {
            isPopup = true;
        }
        
        //var container = isPopup ? app.getContainer() : app.getRootAppInstance().getContainer();
        var container = app.getContainer();
        try {
            var layout = container.getLayout();
            if (layout instanceof cpr.controls.layouts.FormLayout ||
                layout instanceof cpr.controls.layouts.VerticalLayout) {
                app.removeFloatingControl(this._activeLoadMask);
            } else {
                hideConstraint = this.wrapConstraints(app, hideConstraint);
                container.replaceConstraint(this._activeLoadMask, hideConstraint);
            }
            if (this._activeLoadMask) {
                this._activeLoadMask.module.count(0);
                this._activeLoadMask.module.hide();
            }
        } catch (ex) {
            hideConstraint = null;
        }
        
        this._activeLoadMask = null;
    }
};

/**
 * App 화면의 Layout에 맞게 컨트롤 배치 조건 래핑
 * @param {cpr.core.AppInstance} app 앱인스턴스
 * @param {cpr.controls.layouts.Constraint}constraint 래핑할 배치조건
 * @param {cpr.core.AppInstance} poApp 앱인스턴스
 * @returns 래핑된 배치조건
 */
AppKit.prototype.wrapConstraints = function(app, constraint, poApp) {
    var isPopup = false;
    if (app.getHost() && app.getHost().modal === true) {
        isPopup = true;
    }
    
    var layout;
    var container = null;
    if (poApp == null) {
        //container = isPopup ? app.getContainer() : app.getRootAppInstance().getContainer();
        container = app.getContainer();
        poApp = isPopup ? app : app.getRootAppInstance();
    } else {
        container = poApp.getContainer();
    }
    layout = container.getLayout();
    
    if (layout instanceof cpr.controls.layouts.ResponsiveXYLayout) {
        var positionConstraints = [];
        var allMedia = poApp.allSupportedMedias;
        allMedia.forEach(function(media) {
            var newConst = _.clone(constraint);
            newConst["media"] = media;
            positionConstraints[positionConstraints.length] = newConst;
        });
        return {
            "positions": positionConstraints
        };
    }
    
    return constraint;
};

/**
 * 메인(루트) 앱에 대한 인스턴스를 반환한다.
 * @param {cpr.core.AppInstance} app 앱인스턴스
 * @returns 
 */
AppKit.prototype.getMainApp = function(app) {
    if (app.isRootAppInstance()) {
        return app;
    } else {
        if (app.getHostAppInstance().isRootAppInstance()) return app.getHostAppInstance();
        else return this.getMainApp(app.getHostAppInstance());
    }
};

/**
 *메인(루트) 앱 MDI에 메뉴(탭)를 추가한다. 
 * @param {cpr.core.AppInstance} app 앱인스턴스 
 * @param {#app} psOpenAppId 오픈 APP ID
 * @param {String} psMenuNm 메뉴 명
 * @param {Function} pfCallBack load callBack
 */
AppKit.prototype.openMainMenu = function(app, psOpenAppId, psMenuNm, pfCallBack, psMenuNo) {
    
    var rootApp = this.getMainApp(app);
    
    rootApp.callAppMethod("doDirectOpenToMdi", psOpenAppId, psMenuNm, pfCallBack, psMenuNo);
    
};

/**
 * 메인(루트) 앱 MDI에  해당 메뉴가 이미 오픈되어 있는지 여부를 반환한다.
 * @param {#app} psOpenAppId 오픈 APP ID
 * @param {String} psMenuNm 메뉴 명 
 */
AppKit.prototype.isExistTabItem = function(app, psOpenAppId, psMenuNm) {
    var rootApp = this.getMainApp(app);
    
    if (psOpenAppId.indexOf(".clx") != -1) {
        psOpenAppId = psOpenAppId.substring(0, psOpenAppId.indexOf(".clx"));
    }
    
    var ds = new cpr.data.DataSet("ds");
    ds.addColumn(new cpr.data.header.DataHeader("MENU_TYPE", "string"));
    ds.addColumn(new cpr.data.header.DataHeader("MENU_NM", "string"));
    ds.addColumn(new cpr.data.header.DataHeader("URL_ADDR", "string"));
    ds.addRowData({
        "MENU_TYPE": "DIRECT_MENU",
        "MENU_NM": psMenuNm,
        "URL_ADDR": psOpenAppId
    });
    
    return rootApp.callAppMethod("isExistTabItem", psOpenAppId, ds.getRow(0));
};

/**
 * 메인(루트) 앱 MDI에  현재 선택된 메뉴를 닫는다
 * @param {#app} psOpenAppId 오픈 APP ID
 */
AppKit.prototype.closeSelectMainMenu = function(app) {
    var rootApp = this.getMainApp(app);
    
    return rootApp.callAppMethod("closeSelectMdiItem");
};

/**
 * 모바일 접속여부를 반환한다.
 */
AppKit.prototype.isAccessMobile = function() {
    var info = cpr.utils.Util.detectBrowser();
    if (info.mobile || info.os.indexOf("Android") > -1) return true;
    return false;
};

/**
 * 해당 오브젝트가 함수 타입인지 여부를 반환한다.
 */
AppKit.prototype.isFunc = function(poCallBackFunc) {
    if (typeof(poCallBackFunc) == "function") return true;
    return false;
};

/**
 * 메인 화면에 데이터 변경사항이 있는지 여부를 체크한다.<br>
 * 그리드, 폼레이아웃(프리폼) 대상(UDC, EMB 포함)<br>
 * 그리드 ignoreModify 사용자속성 "Y" 지정시 continue
 * @param {cpr.core.AppInstance} app 앱인스턴스
 * @param {String} psAftMsg? 메시지구분
 * @param {cpr.controls.Container} poContainer? 컨테이너
 * @returns {Boolean} 데이터 변경여부
 */
AppKit.prototype.isAppModified = function(app, psAftMsg, poContainer) {
    var container;
    
    if (poContainer != null) {
        container = poContainer;
    } else {
        var mainApp = this.getMainApp(app);
        if (mainApp == null) return false;
        container = mainApp.getContainer();
    }
    
    var vaDataCtrls = new Array();
    
    var _this = this;
    
    function getChildRecursive(poContainer) {
        var vaChildCtrls = poContainer.getAllRecursiveChildren();
        for (var i = 0, len = vaChildCtrls.length; i < len; i++) {
            if (vaChildCtrls[i].type == "grid") {
                vaDataCtrls.push(vaChildCtrls[i]);
                //입력형식의 폼레이아웃은 form-box CSS로 구분	
            } else if (vaChildCtrls[i] instanceof cpr.controls.Container && vaChildCtrls[i].style.getClasses().indexOf(_this.FreeForm._FORM_LAYOUT_CSS) != -1) {
                vaDataCtrls.push(vaChildCtrls[i]);
            } else if (vaChildCtrls[i] instanceof cpr.controls.UDCBase) {
                var voUdcApp = vaChildCtrls[i].getEmbeddedAppInstance();
                if (voUdcApp) getChildRecursive(voUdcApp.getContainer());
            } else if (vaChildCtrls[i] instanceof cpr.controls.EmbeddedApp) {
                var voEmbApp = vaChildCtrls[i].getEmbeddedAppInstance();
                if (voEmbApp) getChildRecursive(voEmbApp.getContainer());
            }
        }
    }
    getChildRecursive(container);
    
    var modify = false;
    var ctrl = null;
    var vsFieldLabel = "";
    for (var i = 0, len = vaDataCtrls.length; i < len; i++) {
        ctrl = vaDataCtrls[i];
        if (ctrl.type == "grid") {
            
            //그리드 수정 내역 체크 무시 attr
            if (ctrl.userAttr("ignoreModify") === "Y" || ctrl.dataSet == null) continue;
            if (ctrl.dataSet.isModified()) {
                modify = true;
                vsFieldLabel = ctrl.fieldLabel;
                break;
            }
        } else {
            var dataSet = this.Group.getBindDataSet(ctrl.getAppInstance(), ctrl);
            if (dataSet != null && dataSet.isModified()) {
                modify = true;
                vsFieldLabel = ctrl.fieldLabel;
                break;
            }
        }
    }
    //변경사항이 반영되지 않았습니다. 계속 하시겠습니까? confirm
    if (modify && psAftMsg != null && psAftMsg.toUpperCase() == "CRM") {
        if (!this.Msg.confirm(app, "CRM-M003", [vsFieldLabel])) return true;
        else return false;
    }
    return modify;
};

/**
 * 메인 화면에 데이터 변경사항이 있는지 여부를 체크한다.
 * @param {cpr.core.AppInstance} app 앱인스턴스
 * @param {cpr.controls.Container} poContainer? 컨테이너
 * @returns {Object Array} 변경된 데이터셋 객체 배열
 */
AppKit.prototype.getAllAppModifiedDataSet = function(app, poContainer) {
    var container;
    
    if (poContainer != null) {
        container = poContainer;
    } else {
        var mainApp = this.getMainApp(app);
        if (mainApp == null) return false;
        container = mainApp.getContainer();
    }
    
    var vaDataCtrls = new Array();
    var vaDataSets = new Array();
    
    function getChildRecursive(poContainer) {
        var vaChildCtrls = poContainer.getAllRecursiveChildren();
        for (var i = 0, len = vaChildCtrls.length; i < len; i++) {
            if (vaChildCtrls[i].type == "grid") {
                vaDataCtrls.push(vaChildCtrls[i]);
            } else if (vaChildCtrls[i] instanceof cpr.controls.Container && vaChildCtrls[i].style.getClasses().indexOf(this._FORM_LAYOUT_CSS) != -1) {
                vaDataCtrls.push(vaChildCtrls[i]);
            } else if (vaChildCtrls[i] instanceof cpr.controls.UDCBase) {
                var voUdcApp = vaChildCtrls[i].getEmbeddedAppInstance();
                if (voUdcApp) getChildRecursive(voUdcApp.getContainer());
            } else if (vaChildCtrls[i] instanceof cpr.controls.EmbeddedApp) {
                var voEmbApp = vaChildCtrls[i].getEmbeddedAppInstance();
                if (voEmbApp) getChildRecursive(voEmbApp.getContainer());
            }
        }
    }
    getChildRecursive(container);
    
    var ctrl = null;
    for (var i = 0, len = vaDataCtrls.length; i < len; i++) {
        ctrl = vaDataCtrls[i];
        if (ctrl.type == "grid") {
            vaDataSets.push(ctrl.dataSet);
        } else {
            var dataSet = this.Group.getBindDataSet(ctrl.getAppInstance(), ctrl);
            if (dataSet == null) continue;
            vaDataSets.push(dataSet);
        }
    }
    
    return vaDataSets;
};

/**
 * 메인화면에 막(Cover)를 씌운다.
 * @param {cpr.core.AppInstance} app 앱인스턴스
 */
AppKit.prototype.coverPage = function(app) {
    var coverCtl = new cpr.controls.Container("comPageCover");
    coverCtl.style.css({
        "background-color": "#ededed",
        "opacity": "0.5"
    });
    coverCtl.setLayout(new cpr.controls.layouts.XYLayout());
    var mainApp = this.getMainApp(app);
    
    var container = mainApp.getContainer();
    var layout = container.getLayout();
    if (layout instanceof cpr.controls.layouts.FormLayout || layout instanceof cpr.controls.layouts.VerticalLayout) {
        mainApp.floatControl(coverCtl, {
            "top": "0px",
            "right": "0px",
            "bottom": "0px",
            "left": "0px"
        });
    } else {
        container.addChild(coverCtl, {
            "top": "0px",
            "right": "0px",
            "bottom": "0px",
            "left": "0px"
        });
    }
};

/**
 * 메인화면에 막(Cover)를 제거한다.
 * @param {cpr.core.AppInstance} app 앱인스턴스
 */
AppKit.prototype.removeCover = function(app) {
    var coverCtl = new cpr.controls.Container("comPageCover");
    coverCtl.style.css({
        "background-color": "#ededed",
        "opacity": "0.5"
    });
    coverCtl.setLayout(new cpr.controls.layouts.XYLayout());
    var mainApp = this.getMainApp(app);
    var container = mainApp.getContainer();
    
    var floatCtrls = mainApp.getFloatingControls();
    floatCtrls.filter(function(ctrl) {
        return ctrl instanceof cpr.controls.Container && ctrl.id == "comPageCover";
    }).forEach(function(ctrl) {
        var layout = container.getLayout();
        if (layout instanceof cpr.controls.layouts.FormLayout || layout instanceof cpr.controls.layouts.VerticalLayout) {
            mainApp.removeFloatingControl(ctrl);
        } else {
            container.removeChild(ctrl);
        }
    });
};

/**
 * 컨트롤(그룹) 또는 Grid의 내의 입력 값에 대한 유효성 체크를 수행한다.
 * @param {cpr.core.AppInstance} app 앱인스턴스
 * @param {#uicontrol | Array} paCtlId 컨트롤 ID
 * @param {"all" | "modify" | "current"}  dataScope? (all:그리드의 전체 데이터, modify:변경된 전체 Row, current:현재  Row)
 * @param {Boolean} isMsgAlert validation 메시지 출력 여부
 * @returns {Boolean} Valid true, Invalid false. <br>
 *  	참고 : 1. 그리드에 연결된 데이터셋의 info는 PK컬럼으로 인식<br>
 *              그리드 초기화시 (Grid.init) info에 설정된 PK컬럼은 필수값으로 지정되고 해당 컬럼에 ignorePk="Y" 사용자속성 부여시 필수여부 체크를 무시한다.<br>
 *           2. 그리드 + 폼레이아웃(입력폼) 구성이고 그리드 사용자 속성에 bindDataFormId(폼레이아웃ID) 지정시 유효성체크 부적합 셀은  bindDataFormId에 지정된 폼레이아웃의 컨트롤에 포커싱이 간다. 
 *           
 */
AppKit.prototype.validate = function(app, paCtlId, dataScope, isMsgAlert) {
    
    dataScope = dataScope != null ? dataScope : "upd";
    if (!(paCtlId instanceof Array)) {
        paCtlId = [paCtlId];
    }
    
    var valid = true;
    for (var i = 0, len = paCtlId.length; i < len; i++) {
        var ctrlId = paCtlId[i];
        var ctrl = app.lookup(paCtlId[i]);
        if (ctrl instanceof cpr.controls.Grid) {
            valid = this._validateGrid(ctrl, dataScope, isMsgAlert);
        } else if (ctrl instanceof cpr.controls.Container) {
            /** @type cpr.bind.BindContext */
            var bindContext = this.Group.getBindContext(app, ctrl);
            if (bindContext) {
                /**@type cpr.data.DataSet */
                var dataset = bindContext.grid ? bindContext.grid.dataSet : bindContext.dataSet;
                var rowIndex = bindContext.grid ? bindContext.grid.getSelectedRowIndex() : bindContext.rowIndex;
                //프리폼의 상태가 삭제상태이면... 유효성 체크에서 제외함
                if (dataset.getRowState(rowIndex) == cpr.data.tabledata.RowState.DELETED) continue;
                
                if (bindContext.grid) {
                    valid = this._validateFreeForm(ctrl, isMsgAlert);
                } else {
                    valid = this._validateControl(ctrl, null, dataScope, isMsgAlert);
                }
            } else {
                valid = this._validateControl(ctrl, null, dataScope, isMsgAlert);
            }
        } else {
            valid = this._validateControl(ctrl, null, dataScope, isMsgAlert);
        }
        
        if (valid == false) {
            return false;
        }
    }
    
    return true;
};

/**
 * 일반 컨트롤에 대한 Validation 체크
 * @param {cpr.controls.UIControl} ctrl
 * @param {cpr.controls.UIControl} poParentCtl 
 * @param {Boolean} isMsgAlert validation 메시지 출력 여부
 * @param {"all" | "modify" | "current"}  dataScope? (all:그리드의 전체 데이터, modify:변경된 전체 Row, current:현재  Row)
 * @private
 */
AppKit.prototype._validateControl = function(ctrl, poParentCtl, isMsgAlert, dataScope) {
    if (!ctrl) return true;
    
    var valid = true;
    var _this = this;
    if (ctrl instanceof cpr.controls.Container) { // Group 일 경우 체크
        if (ctrl instanceof cpr.controls.Grid) {
            valid = this._validateGrid(ctrl, dataScope, isMsgAlert);
            return valid;
        } else {
            var children = this._getChildren(ctrl);
            var child;
            for (var i = 0, len = children.length; i < len; i++) {
                child = children[i];
                
                if (!(child.getParent() instanceof cpr.controls.Grid)) {
                    // 컨트롤별 Validation Check
                    if (this._validateControl(child, ctrl, isMsgAlert) == false) {
                        valid = false;
                        break;
                    }
                }
            }
        }
        
        return valid;
    } else if (ctrl instanceof cpr.controls.UDCBase) { //UDC인 경우
        var embApp = ctrl.getEmbeddedAppInstance();
        var children = embApp.getContainer().getAllRecursiveChildren();
        var child;
        for (var i = 0, len = children.length; i < len; i++) {
            child = children[i];
            // 컨트롤별 Validation Check
            if (this._validateControl(child, ctrl, isMsgAlert) == false) {
                valid = false;
                break;
            }
        }
        return valid;
        
    } else {
        valid = this.Validator.validate(ctrl, ctrl.value, poParentCtl, null, null, null, isMsgAlert);
        
        if (valid == false) {
            //탭내에 컨트롤이 존재하는 경우... 해당 탭페이지 포커싱
            this._focusToTabItem(ctrl);
            ctrl.focus();
        }
        return valid;
    }
};

/**
 * @private
 * 그리드와 Selection바인딩된 프리폼의 변경된 전체 데이터에 대한 Validation 체크
 * @param {cpr.controls.Container} poForm 체크할 프리폼 컨트롤객체
 * @param {Boolean} isMsgAlert validation 메시지 출력 여부
 * @returns {Boolean}
 */
AppKit.prototype._validateFreeForm = function(poForm, isMsgAlert) {
    /** @type cpr.controls.Container */
    var form = poForm;
    if (!form) return false;
    
    var _app = form.getAppInstance();
    
    var bindContext = this.Group.getBindContext(_app, form);
    var grid = bindContext.grid;
    var dataSet = grid.dataSet;
    var _this = this;
    
    var allChildControls = new Array();
    var getChildRecursive = function(poContainer) {
        var childCtrls = poContainer.getAllRecursiveChildren();
        for (var i = 0, len = childCtrls.length; i < len; i++) {
            if (childCtrls[i] instanceof cpr.controls.Container) {
                getChildRecursive(childCtrls[i]);
            } else if (childCtrls[i] instanceof cpr.controls.UDCBase) {
                var udcApp = childCtrls[i].getEmbeddedAppInstance();
                if (udcApp) getChildRecursive(udcApp.getContainer());
            } else if (childCtrls[i] instanceof cpr.controls.EmbeddedApp) {
                var embApp = childCtrls[i].getEmbeddedAppInstance();
                if (embApp) getChildRecursive(embApp.getContainer());
            } else {
                allChildControls.push(childCtrls[i]);
            }
        }
    }
    getChildRecursive(form);
    var allTargetControls = allChildControls.filter(function(ctrl) {
        //컬럼 유형이 output이면... SKIP
        if (ctrl == null || ctrl.type == "output" || ctrl.type == "button" || ctrl.type == "img") return false;
        //컨트롤에 Bind된 컬럼이 없으면...SKIP
        var bind = ctrl.getBindInfo("value");
        //20210429 UDC에 포함된 컨트롤 유효성체크위해
        if (bind != null && bind.type == "appproperty") return true;
        
        if (bind == null || bind.type != "datacolumn" || bind.columnName == null) return false;
        
        return true;
    });
    
    var rowIndexs = dataSet.getRowStatedIndices(cpr.data.tabledata.RowState.INSERTED | cpr.data.tabledata.RowState.UPDATED);
    var _this = this;
    var invalid = rowIndexs.some(function(idx) {
        var row = dataSet.getRow(idx);
        /**@type cpr.controls.UIControl */
        var ctrl = null;
        
        for (var i = 0, len = allTargetControls.length; i < len; i++) {
            ctrl = allTargetControls[i];
            //컨트롤에 Bind된 컬럼이 없으면...SKIP
            var bind = ctrl.getBindInfo("value");
            var ctrlValue;
            //20210429 UDC에 포함된 컨트롤 유효성체크위해
            if (bind.type == "appproperty") {
                ctrlValue = row.getValue(ctrl.getAppInstance().getAppPropertyBindInfo("value").columnName);
            } else {
                ctrlValue = row.getValue(bind.columnName);
            }
            //신규행  PK 체크 무시... SKIP
            if (row.getState() == cpr.data.tabledata.RowState.INSERTED && (ctrl.userAttr("ignorePk") == "Y")) continue;
            
            // 컨트롤별 Validation Check
            if (_this.Validator.validate(ctrl, ctrlValue, form, null, null, null, isMsgAlert) == false) {
                //유효성 체크로 인해 selection-change 발생여부 셋팅 
                grid.userAttr("selectionChangeByValidation", "true");
                _this._focusToTabItem(form);
                //탭내에 컨트롤이 존재하는 경우... 해당 탭페이지 포커싱
                grid.selectRows(idx);
                _app.focus(ctrl);
                
                return true;
            }
        }
        return false;
    });
    if (invalid == true) {
        return false;
    }
    
    return true;
};

/**
 * Grid의 변경된 전체 데이터에 대한 Validation 체크<br>
 * 가능한 한 Validation 체크시 validate 메소드를 사용
 * @param {cpr.controls.Grid} poGrid 체크할 Grid
 * @param {"all" | "modify" | "current"} dataScope all:그리드의 전체 데이터, modify:변경된 전체 Row, current:현재  Row
 * @param {Boolean} isMsgAlert validation 메시지 출력 여부
 * @returns {Boolean}
 * @private
 */
AppKit.prototype._validateGrid = function(poGrid, dataScope, isMsgAlert) {
    dataScope = dataScope != null ? dataScope : "modify";
    /** @type cpr.controls.Grid */
    var grd = poGrid;
    if (!grd) return false;
    
    var vsDataBindCtxId = grd.userAttr("bindDataFormId");
    
    var _this = this;
    /**
     * @type cpr.controls.gridpart.GridBand
     */
    var detailBand = grd.detail;
    var cellCnt = detailBand.cellCount;
    
    /**
     * @type cpr.data.DataSet
     */
    var dataSet = grd.dataSet;
    var rowIndexs = null;
    if (dataScope == "all") {
        rowIndexs = dataSet.getRowStatedIndices(cpr.data.tabledata.RowState.INSERTED | cpr.data.tabledata.RowState.UPDATED | cpr.data.tabledata.RowState.DELETED | cpr.data.tabledata.RowState.UNCHANGED);
    } else {
        rowIndexs = dataSet.getRowStatedIndices(cpr.data.tabledata.RowState.INSERTED | cpr.data.tabledata.RowState.UPDATED);
    }
    var _this = this;
    var invalid = rowIndexs.some(function(idx) {
        var row = dataSet.getRow(idx);
        var col = null;
        for (var i = 0; i < cellCnt; i++) {
            /**  @type cpr.controls.gridpart.GridColumn */
            col = detailBand.getColumn(i);
            //컬럼 매핑노드가 없으면... SKIP
            if (col.columnName == null || col.columnName == "") continue;
            if (col.columnType == "checkbox" || col.columnType == "rowindex") continue;
            //컬럼 유형이 output이면... SKIP
            if (col.controlType == null || col.controlType == "output" || col.controlType == "button" || col.controlType == "img") continue;
            //신규행  PK 체크 무시... SKIP
            if (row.getState() == cpr.data.tabledata.RowState.INSERTED && (col.control && col.control.userAttr("ignorePk") == "Y")) continue;
            
            // 컨트롤별 Validation Check
            if (_this.Validator.validate(col.control, row.getValue(col.columnName), grd, idx, i, null, isMsgAlert) == false) {
                //유효성 체크로 인해 selection-change 발생여부 셋팅 
                grd.userAttr("selectionChangeByValidation", "true");
                //탭내에 컨트롤이 존재하는 경우... 해당 탭페이지 포커싱
                _this._focusToTabItem(grd);
                if (ValueUtil.isNull(vsDataBindCtxId)) {
                    grd.setEditRowIndex(idx, true);
                    grd.focusCell(idx, i);
                    //포커싱할 컬럼이 UDC인 경우에...
                    var dctrl = grd.detail.getColumn(i).control;
                    if (dctrl instanceof cpr.controls.UDCBase) {
                        var empApp = dctrl.getEmbeddedAppInstance();
                        dctrl = AppUtil.getUDCBindValueControl(dctrl);
                        if (dctrl) empApp.focus(dctrl.id);
                    }
                } else {
                    grd.selectRows(idx);
                    var cctrl = _this.Group.getDataBindedControl(dataSet.getAppInstance(), vsDataBindCtxId, col.columnName);
                    if (cctrl) _this.Control.setFocus(cctrl.getAppInstance(), cctrl.id);
                }
                
                return true;
            }
        }
        return false;
    });
    if (invalid == true) {
        return false;
    }
    
    return true;
};

/**
 * 모바일 여부
 * @param {cpr.core.AppInstance} app 앱인스턴스
 */
AppKit.prototype.isMobile = function(app) {
    var userAgent = navigator.userAgent.toLowerCase();
    if (userAgent.indexOf("mobile") > -1) {
        return true;
    }
    return false;
}

/**
 * Validation 체크시 컨트롤이 속한 탭폴더 선택용
 * @param {cpr.controls.UIControl} ctrl 컨트롤 객체
 * @private
 */
AppKit.prototype._focusToTabItem = function(ctrl) {
    /**@type cpr.controls.TabFolder */
    var tab = null;
    ctrl.findParent(function(pctrl) {
        if (pctrl instanceof cpr.controls.TabFolder) {
            tab = pctrl;
            return true;
        }
        return false;
    });
    if (tab) {
        var tabItem = null;
        var tabItems = tab.getTabItems();
        ctrl.findParent(function(pctrl) {
            tabItems.some(function(each) {
                if (each.content == pctrl) {
                    tabItem = each;
                    return true;
                }
                return false;
            });
            return tabItem != null;
        });
        if (tabItem && tabItem != tab.getSelectedTabItem()) {
            tab.setSelectedTabItem(tabItem);
        }
    }
};

/**
 * 그룹 컨트롤내의 자식 컨트롤 목록을 반환한다.
 * @param {cpr.controls.Container} pcGroup 그룹컨트롤
 * @private
 */
AppKit.prototype._getChildren = function(pcGroup) {
    var children = pcGroup.getAllRecursiveChildren();
    
    function getNextControls(each, children) {
        var order = [each];
        var next = each;
        while (next != null) {
            next = next.getNextControl();
            if (next != null && children.indexOf(next) > -1 && order.indexOf(next) == -1) order.push(next);
            else next = null;
        }
        return order;
    }
    
    var orderCtrls = [];
    children.forEach(function(each) {
        if (children.indexOf(each.getPrevControl()) == -1 && each.getNextControl() != null) {
            orderCtrls = getNextControls(each, children);
        }
    });
    
    var etcCtrls = [];
    children.forEach(function(each) {
        if (orderCtrls.indexOf(each) == -1) {
            etcCtrls.push(each);
        }
    });
    
    return orderCtrls.concat(etcCtrls);
};

var activeMsg = [];

/**
 * @param {cpr.core.AppInstance} 현재 앱인스턴스
 * @param {String} msgType alert (확인버튼) , confirm (확인, 취소 버튼)
 * @param {String} msgText 메시지 내용을 보여주고 관련하여 \n으로 입력시 다음행에서 
 * @param {Function} okCallbackFn 확인을 클릭시 동작하는 내용  
 * @param {Function} cancleCallbackFn 취소을 클릭시 동작하는 내용  
 * @param {psTitle} title  메시지 영역의 타이틀 명  (Optional)
 * @param {cpr.controls.Control} targetCtrl 타켓 컨트롤(포커스 적용)
 * @param {Number} viewErrorNo 에러 로그 번호 
 */
AppKit.prototype._showMsg = function(app, msgType, msgText, okCallbackFn, cancleCallbackFn, title, targetCtrl, viewErrorNo, isBtnValYn) {
    
    var showConstraint = {
        "position": "absolute",
        "top": "0",
        "bottom": "0",
        "left": "0",
        "right": "0"
    };
    
    /** @type cpr.controls.UDCBase */
    var msgUdc = null;
    
    if (msgType === "alert") {
        msgUdc = new udc.com.comMsgDlg("___alert___");
        msgUdc.getUDCApp().lookup("btnConfirm").visible = false;
        msgUdc.getUDCApp().lookup("btnClose").visible = false;
        
        msgUdc.getUDCApp().setAppProperty("type", "alert");
        
        var btnCancle = msgUdc.getUDCApp().lookup("btnCancle");
        btnCancle.visible = true;
        btnCancle.value = "확인";
        btnCancle.style.setClasses("btn-primary");
        
        btnCancle.addEventListenerOnce("click", function() {
            //var _app = msgUdc.getUDCApp();
            msgUdc.dispatchEvent(new cpr.events.CUIEvent("close"));
            msgUdc.dispose();
        });
        
        msgUdc.addEventListenerOnce("close", function() {
            msgUdc.dispose();
            if (targetCtrl) targetCtrl.focus();
        });
        
        if (okCallbackFn) {
            msgUdc.addEventListenerOnce("close", okCallbackFn);
        }
        
    } else if (msgType === "confirm") {
        msgUdc = new udc.com.comMsgDlg("___confirm___");
        msgUdc.getUDCApp().setAppProperty("type", "confirm");
        
        msgUdc.addEventListenerOnce("cancel", function() {
            msgUdc.dispose();
            if (targetCtrl) targetCtrl.focus();
        });
        msgUdc.addEventListenerOnce("close", function() {
            msgUdc.dispose();
            if (targetCtrl) targetCtrl.focus();
        });
        
        if (okCallbackFn) {
            msgUdc.addEventListenerOnce("close", okCallbackFn);
        }
        if (cancleCallbackFn) {
            msgUdc.addEventListenerOnce("cancel", cancleCallbackFn);
        }
        
        if (isBtnValYn) {
            var btnCancle = msgUdc.getUDCApp().lookup("btnCancle");
            btnCancle.value = "아니오";
            var btnConfirm = msgUdc.getUDCApp().lookup("btnConfirm");
            btnConfirm.value = "예";
        }
        
    } else if (msgType === "errorView") {
        msgUdc = new udc.com.comMsgDlg("___confirm___");
        
        if (title != "등록된 깃플챗 ID가 없습니다.") {
            msgUdc.getUDCApp().lookup("btnViewError").visible = true;
        }
        
        msgUdc.addEventListenerOnce("cancel", function() {
            msgUdc.dispose();
            if (targetCtrl) targetCtrl.focus();
        });
        msgUdc.addEventListenerOnce("close", function() {
            msgUdc.dispose();
            if (targetCtrl) targetCtrl.focus();
        });
        
        if (okCallbackFn) {
            msgUdc.addEventListenerOnce("close", okCallbackFn);
        }
        if (cancleCallbackFn) {
            msgUdc.addEventListenerOnce("cancel", cancleCallbackFn);
        }
        
        if (viewErrorNo) msgUdc.setErrorNo(viewErrorNo);
    }
    
    // 메시지 내용을 복사 
    if (title) msgUdc.setMsgTitle(title);
    if (msgText) msgUdc.setMsgText(msgText);
    
    msgUdc.style.css(showConstraint);
    msgUdc.visible = true;
    
    app.getRootAppInstance().floatControl(msgUdc);
    
};

/**
 * 권한 유틸
 * @constructor
 * @param {common.module} appKit
 */
function AppAuthKit(appKit) {
    this._appKit = appKit;
};

/**
 * 로그인 사용자의 정보 취득
 * @param {cpr.core.AppInstance} app 앱인스턴스
 * @param 
 *          {"USER_ID" | "USER_NM" | "AGENCY_CONTACTS"} psUserInfoType? (Optional) 사용자 정보 변수 <br>
            getUserInfo(app, "USER_ID")    // 로그인 사용자 ID<br>
            getUserInfo(app, "USER_NM")    // 사용자명<br> 
            getUserInfo(app, "MEMBER_TYPE") // 권한 구분<br>
            getUserInfo(app, "INST_NO")     // 기관 코드<br>           
            getUserInfo(app, "TOP_MENU_NO") // 사용자 최상위 메뉴 번호<br>
            getUserInfo(app, "DEPT_CD")     // 담당 부서 코드<br>
            getUserInfo(app, "DEPT_NM")     // 담당 부서명<br>
            getUserInfo(app, "ENFSN_NO")    // 종사자 번호<br> 
            getUserInfo(app, "UNT_TASKWK_SE_CD") // 단위업무코드<br>
            getUserInfo(app, "AGENCY_CONTACTS")  //사용자 권한 시스템명<br>
            getUserInfo(app, "GENDER")      // 성별<br>
            getUserInfo(app, "AGE")         // 나이<br>
            getUserInfo(app, "BIRTHDATE")   // 생일<br>
            getUserInfo(app, "EMAIL")       // 이메일<br>
            getUserInfo(app, "MOBILE")      // 핸드폰 번호<br>
            getUserInfo(app, "WRD_TELNO")   // 유선 전화번호<br>
            getUserInfo(app, "L_LOGIN_IP")  // 로그인 IP<br>
            getUserInfo(app, "PROFILE")     // 접속 서버 정보<br>
            getUserInfo(app, "GROUP_AUTHRT_SE_CD") // 그룹권한구분코드<br>
            getUserInfo(app, "AUTHRT_SE_CD") // 권한구분코드<br>
 * @returns 
 *          {String | cpr.data.DataMap} psUserInfoType 생략시 DataMap 형태의 사용자 정보 리턴 <br>
            getUserInfo(app).getDatas() 전체 정보 jsonObject 형식 반환<br>           
 */
AppAuthKit.prototype.getUserInfo = function(app, psUserInfoType) {
    
    var rootApp = app.getRootAppInstance();
    
    if (rootApp.hasAppMethod("getUserInfo")) {
        if (ValueUtil.isNull(psUserInfoType)) {
            return rootApp.callAppMethod("getUserInfo");
        } else {
            return rootApp.callAppMethod("getUserInfo", psUserInfoType);
        }
    }
};

/**
 * 메뉴 정보 취득
 * @param {cpr.core.AppInstance} app 앱인스턴스
 * @param {String} psMenuType?  메뉴 정보 TYPE <br>
            getMenuInfo.get(app, "MENU_ID")   // 메뉴ID<br>
            getMenuInfo.get(app, "CALL_PAGE") // APP ID<br>
            getMenuInfo.get(app, "MENU_NM")   // 메뉴명<br>
            getMenuInfo.get(app, "UNT_TASKWK_SE_CD")   // 단위업무코드<br>
 * @returns {cpr.utils.ObjectMap}  psMenuType 생략시 메뉴 정보 MAP 리턴 		
 */
AppAuthKit.prototype.getMenuInfo = function(app, psMenuType) {
    var voMap = new cpr.utils.ObjectMap();
    
    var _mainApp = this._appKit.getMainApp(app);
    var vsData = null;
    
    /** @type cpr.controls.MDIFolder */
    var vcMdi = _mainApp.lookup("mdiCn");
    if (vcMdi) {
        var vcTabItem = vcMdi.getSelectedTabItem();
        if (vcTabItem != null) {
            vsData = vcTabItem.userAttr("__menuInfo");
            _mainApp.__menuInfo = vsData;
        }
    }
    
    if (!ValueUtil.isNull(vsData)) {
        var voData = JSON.parse(vsData);
        if (psMenuType != null) {
            return ValueUtil.fixNull(voData[psMenuType]);
        } else {
            for (var key in voData) {
                voMap.put(key, ValueUtil.fixNull(voData[key]));
            }
            return voMap;
        }
    } else {
        return voMap;
    }
};

/**
 * 현재 선택된 시스템 코드를 반환합니다.(로그인 사용자의 시스템 코드와는 무관합니다.)
 * key {MENU_NO : 시스템 코드의 메뉴번호, UNT_TASKWK_SE_CD : 시스템 코드의 업무구분코드}
 * @param {cpr.core.AppInstance} app 앱인스턴스
 * @returns {Object}          
 */
AppAuthKit.prototype.getSelectSysCd = function(app) {
    var rootApp = app.getRootAppInstance();
    if (rootApp.hasAppMethod("getSelectSysCd")) {
        return rootApp.callAppMethod("getSelectSysCd");
    }
};

/**
 * 화면 버튼의 사용자 권한 적용
 * @param {cpr.core.AppInstance} app 앱인스턴스
 * @param {#Button} paSaveBtnId 저장 버튼 ID
 * @param {#Button} paUpdateBtnId 수정 버튼 ID
 * @param {#Button} paInsertBtnId 등록(신규) 버튼 ID
 * @param {#Button} paDeleteBtnId 삭제 버튼 ID 
 */
AppAuthKit.prototype.setBtnUseAuth = function(app, paSaveBtnId, paUpdateBtnId, paDeleteBtnId, paInsertBtnId) {
    
    paInsertBtnId = paInsertBtnId != null ? paInsertBtnId : new Array();
    if (!(paInsertBtnId instanceof Array)) {
        paInsertBtnId = [paInsertBtnId];
    }
    
    paUpdateBtnId = paUpdateBtnId != null ? paUpdateBtnId : new Array();
    if (!(paUpdateBtnId instanceof Array)) {
        paUpdateBtnId = [paUpdateBtnId];
    }
    
    paDeleteBtnId = paDeleteBtnId != null ? paDeleteBtnId : new Array();
    if (!(paDeleteBtnId instanceof Array)) {
        paDeleteBtnId = [paDeleteBtnId];
    }
    
    paSaveBtnId = paSaveBtnId != null ? paSaveBtnId : new Array();
    if (!(paSaveBtnId instanceof Array)) {
        paSaveBtnId = [paSaveBtnId];
    }
    
    var submit = new cpr.protocols.Submission("subBtnAuth");
    submit.action = "/isry/itgcm/sysmgmt/pgmemu/selectButtonUseYn.do";
    app.register(submit);
    
    this._appKit.Submit.send(app, submit.id, function(pbSuccess) {
        if (pbSuccess) {
            var btnUseInfo = JSON.parse(submit.xhr.responseText)["dmButtonUseYn"];
            
            // 등록(신규) 버튼
            if (paInsertBtnId.length > 0) {
                paInsertBtnId.forEach(function(ctrlId) {
                    app.lookup(ctrlId).bind("enabled").toExpression("'" + btnUseInfo["REG_BUTTON_USE_YN"] + "'== \"Y\" ? true : false");
                });
            }
            
            // 수정 버튼
            if (paUpdateBtnId.length > 0) {
                paUpdateBtnId.forEach(function(ctrlId) {
                    app.lookup(ctrlId).bind("enabled").toExpression("'" + btnUseInfo["MDFCN_BUTTON_USE_YN"] + "'== \"Y\" ? true : false");
                });
            }
            
            // 삭제 버튼
            if (paDeleteBtnId.length > 0) {
                paDeleteBtnId.forEach(function(ctrlId) {
                    app.lookup(ctrlId).bind("enabled").toExpression("'" + btnUseInfo["DEL_BUTTON_USE_YN"] + "'== \"Y\" ? true : false");
                });
            }
            
            // 저장 버튼
            if (paSaveBtnId.length > 0) {
                paSaveBtnId.forEach(function(ctrlId) {
                    app.lookup(ctrlId).bind("enabled").toExpression("'" + btnUseInfo["MNG_BUTTON_USE_YN"] + "'== \"Y\" ? true : false");
                });
            }
            
            // 기본 버튼 적용            
            app.getContainer().getAllRecursiveChildren().forEach(function(childCtrl) {
                
                if (childCtrl instanceof cpr.controls.Button) { // 조회, 초기화 버튼
                    if (childCtrl.id == "btnSearch") {
                        childCtrl.bind("enabled").toExpression("'" + btnUseInfo["INQ_BUTTON_USE_YN"] + "'== \"Y\" ? true : false");
                    } else if (childCtrl.id == "btnReset") {
                        childCtrl.bind("enabled").toExpression("'" + btnUseInfo["INITL_BUTTON_USE_YN"] + "'== \"Y\" ? true : false");
                    }
                } else if (childCtrl instanceof cpr.controls.UDCBase) { // 공통 그리드 버튼
                    if (childCtrl.type == "udc.com.comBtnGrid") {
                        var udcApp = childCtrl.getEmbeddedAppInstance();
                        udcApp.lookup("btnNew").bind("enabled").toExpression("'" + btnUseInfo["REG_BUTTON_USE_YN"] + "'== \"Y\" ? true : false");
                        udcApp.lookup("btnDelete").bind("enabled").toExpression("'" + btnUseInfo["MDFCN_BUTTON_USE_YN"] + "'== \"Y\" ? true : false");
                        udcApp.lookup("btnRestore").bind("enabled").toExpression("'" + btnUseInfo["MDFCN_BUTTON_USE_YN"] + "'== \"Y\" ? true : false");
                        udcApp.lookup("btnSave").bind("enabled").toExpression("'" + btnUseInfo["MNG_BUTTON_USE_YN"] + "'== \"Y\" ? true : false");
                    }
                }
            });
        }
    });
    
};

/**
 * 로그인 사용자의 선택한 기관 권한 정보 취득
 * 
 * @param {cpr.core.AppInstance} app 앱인스턴스
 * @param 
 *          {"INST_NO" | "INST_NM" | "GROUP_AUTHRT_SE_CD"} psKey? (Optional) 기관 권한 정보 Key <br>
            getInstAuthInfo(app, "INST_NO")    // 기관번호<br>
            getInstAuthInfo(app, "INST_NM")    // 기관명<br> 
            getInstAuthInfo(app, "GROUP_AUTHRT_SE_CD") // 그룹권한구분코드<br>
            getInstAuthInfo(app, "AUTHRT_SE_CD") // 권한구분코드<br>
            getInstAuthInfo(app, "UNT_TASKWK_SE_CD") // 단위업무코드<br>
            getInstAuthInfo(app, "INST_TYPE_SE_CD") // 기관유형구분코드<br>
            getInstAuthInfo(app, "SYS_MNGR_YN")     // 시스템관리자여부<br>
            getInstAuthInfo(app, "MAIST_YN")        // 주기관여부 (소속기관)<br>
 * @returns 
 *          {String | Number | cpr.data.DataMap} psUserInfoType 생략시 DataMap 형태의 사용자 정보 리턴 <br>
            getInstAuthInfo(app).getDatas() 전체 정보 jsonObject 형식 반환<br>           
 */
AppAuthKit.prototype.getInstAuthInfo = function (app, psKey) {
    var rootApp = app.getRootAppInstance();
    
    if (rootApp.hasAppMethod("getInstAuthInfo")) {
        if (ValueUtil.isNull(psKey)) {
            return rootApp.callAppMethod("getInstAuthInfo");
        } else {
            return rootApp.callAppMethod("getInstAuthInfo", psKey);
        }
    }
};

globals.createCommonUtil = function() {
    return new AppKit();
};

// 컨텍스트 메뉴 호출(마우스 우클릭) 방지 이벤트
cpr.events.EventBus.INSTANCE.addFilter("contextmenu", function(e) {
    e.preventDefault();
});

// 모든 selection-change 이벤트시 그리드에 대한  필터 추가(for. 그리드의 선택된 로우가 없을 경우 이벤트 전파 차단)
cpr.events.EventBus.INSTANCE.addFilter("selection-change", function(e) {
    // 이벤트를 발생 시킨 컨트롤
    var control = e.control;
    
    // 이벤트 발송자가 그리드 이고.
    if (control instanceof cpr.controls.Grid) {
        /** @type cpr.core.AppInstance */
        var _app = control.getAppInstance();
        
        /** @type cpr.controls.Grid */
        var grid = control;
        if (grid.selectionUnit == "cell" && grid.getSelectedIndices()[0] == null) {
            e.stopPropagation();
        } else {
            var rowIndex = grid.selectionUnit != "cell" ? grid.getSelectedRowIndex() : grid.getSelectedIndices()[0]["rowIndex"];
            // 그리드 선택 ROW가 -1이라면...
            if (rowIndex < 0) {
                // 이벤트 전파를 차단시킵니다.
                e.stopPropagation();
            }
        }
    }
});

// 모든 before-selection-change 이벤트에시 그리드에 대한  필터만 추가.(for. 그리드의 선택된 로우가 없을 경우 이벤트 전파 차단)
cpr.events.EventBus.INSTANCE.addFilter("before-selection-change", function(e) {
    // 이벤트를 발생 시킨 컨트롤
    var control = e.control;
    
    // 이벤트 발송자가 그리드 이고.
    if (control instanceof cpr.controls.Grid) {
        /** @type cpr.core.AppInstance */
        var _app = control.getAppInstance();
        
        // 테스트 화면의 경우 이벤트 적용 안함
        if (e.newSelection[0] == null || e.newSelection[0] == undefined) {
            // 이벤트 전파를 차단시킵니다.
            e.stopPropagation();
        }
    }
});

//모든 before-value-change 이벤트에시 인풋박스에 대한 대소문자 자동변환. (사용자정의 속성에 inputLetter 지정 필요)
cpr.events.EventBus.INSTANCE.addFilter("before-value-change", function(e) {
    // 이벤트를 발생 시킨 컨트롤
    var control = e.control;
    /** @type cpr.core.AppInstance */
    
    // 이벤트 발송자가 인풋박스이면.
    if (control.type === "inputbox") {
        var inputLetter = control.userAttr("inputLetter");
        if (inputLetter == "uppercase") {
            if (/[a-z]/g.test(e.newValue)) {
                var newValue = e.newValue.toUpperCase();
                control.value = newValue;
                e.preventDefault();
                e.stopPropagation();
            }
        } else if (inputLetter == "lowercase") {
            if (/[A-Z]/g.test(e.newValue)) {
                var newValue = e.newValue.toLowerCase();
                control.value = newValue;
                e.preventDefault();
                e.stopPropagation();
            }
        }
    }
});

// 서치인풋 readOnly시 click 이벤트 방지 
cpr.events.EventBus.INSTANCE.addFilter("click", function(e) {
    // 이벤트를 발생 시킨 컨트롤
    var control = e.control;
    
    // 이벤트 발송자가 서치인풋 컨트롤일경우
    if (control instanceof cpr.controls.SearchInput) {
        
        if (control.readOnly) {
            e.stopPropagation();
        } else {
            if (e.target) {
                if (e.target.className == "cl-searchinput-clear") {
                    e.stopPropagation();
                }
            }
        }
        
    }
});

/**
 * 서버와 통신 전 처리, x-csrf-token을 header에 포함하여 전송
 */
cpr.events.EventBus.INSTANCE.addFilter("before-submit", function(e) {
    /**@type cpr.protocols.Submission*/
    var submission = e.control;
    
    if (submission.type != "submission") return;
    
    var vsCsrfTokenHeader = sessionStorage.getItem("x-csrf-token-header");
    var vsCsrfToken = sessionStorage.getItem("x-csrf-token");
    
    if (!ValueUtil.isNull(vsCsrfTokenHeader) && !ValueUtil.isNull(vsCsrfToken)) {
        submission.setHeader(vsCsrfTokenHeader, vsCsrfToken);
    }
});

/**
 * 서버 통신 후 처리, x-csrf-token 취득 후 sessionStorage 저장
 */
cpr.events.EventBus.INSTANCE.addFilter("submit-done", function(e) {
    /**@type cpr.protocols.Submission*/
    var submission = e.control;
    
    if (submission.type != "submission") return;
    
    if (submission.getMetadataKeys().length == 0) return;
    
    var vsCsrfTokenHeader = submission.getMetadata("x-csrf-token-header");
    var vsCsrfToken = submission.getMetadata("x-csrf-token");
    
    if (!ValueUtil.isNull(vsCsrfTokenHeader) && !ValueUtil.isNull(vsCsrfToken)) {
        sessionStorage.setItem("x-csrf-token-header", vsCsrfTokenHeader);
        sessionStorage.setItem("x-csrf-token", vsCsrfToken);
    }
});

cpr.core.Platform.INSTANCE.onerror = function(report) {
    //console.log(JSON.stringify(report.stack, null, "  "));
};

//round 함수
cpr.expression.ExpressionEngine.INSTANCE.registerFunction("getRound", function(value, position) {
    if (isNaN(value)) return 0;
    else if (value == Infinity || value == -Infinity) return 0;
    if (position == undefined || position == null) return Math.round(value);
    else return Math.round(value * (10 * position)) / (10 * position);
});

//floor 함수
cpr.expression.ExpressionEngine.INSTANCE.registerFunction("getFloor", function(value, position) {
    if (isNaN(value)) return 0;
    else if (value == Infinity || value == -Infinity) return 0;
    if (position == undefined || position == null) return Math.floor(value);
    else return Math.floor(value / (10 * position)) * (10 * position);
});

//숫자 천단위 콤마 포맷
cpr.expression.ExpressionEngine.INSTANCE.registerFunction("formatToNumber", function(value) {
    if (isNaN(value)) return value;
    return new String(value).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
});

/**
 * 로그인 사용자의 정보 취득
 * @param {#control} self 컨트롤
 * @param 
 *          {"USER_ID" | "USER_NM" | "AGENCY_CONTACTS"} psUserInfoType? (Optional) 사용자 정보 변수 <br>
            getUserInfo(app, "USER_ID")    // 로그인 사용자 ID<br>
            getUserInfo(app, "USER_NM")    // 사용자명<br> 
            getUserInfo(app, "MEMBER_TYPE") // 권한 구분<br>
            getUserInfo(app, "INST_NO")     // 기관 코드<br>           
            getUserInfo(app, "TOP_MENU_NO") // 사용자 최상위 메뉴 번호<br>
            getUserInfo(app, "DEPT_CD")     // 담당 부서 코드<br>
            getUserInfo(app, "DEPT_NM")     // 담당 부서명<br>
            getUserInfo(app, "ENFSN_NO")    // 종사자 번호<br> 
            getUserInfo(app, "UNT_TASKWK_SE_CD") // 단위업무코드<br>
            getUserInfo(app, "AGENCY_CONTACTS")  //사용자 권한 시스템명<br>
            getUserInfo(app, "GENDER")      // 성별<br>
            getUserInfo(app, "AGE")         // 나이<br>
            getUserInfo(app, "BIRTHDATE")   // 생일<br>
            getUserInfo(app, "EMAIL")       // 이메일<br>
            getUserInfo(app, "MOBILE")      // 핸드폰 번호<br>
            getUserInfo(app, "WRD_TELNO")   // 유선 전화번호<br>
            getUserInfo(app, "L_LOGIN_IP")  // 로그인 IP<br>
            getUserInfo(app, "PROFILE")     // 접속 서버 정보<br>
            getUserInfo(app, "GROUP_AUTHRT_SE_CD") // 그룹권한구분코드<br>
            getUserInfo(app, "AUTHRT_SE_CD") // 권한구분코드<br>
 * @returns 
 *          {String | cpr.data.DataMap} psUserInfoType 생략시 DataMap 형태의 사용자 정보 리턴 <br>
            getUserInfo(app).getDatas() 전체 정보 jsonObject 형식 반환<br>           
 */
cpr.expression.ExpressionEngine.INSTANCE.registerFunction("getUserInfo", function(self, psUserInfoType) {
    
    var _app = self.getAppInstance();   
    
    if (_app) {       
        var rootApp = _app.getRootAppInstance();
        
        if (rootApp.hasAppMethod("getUserInfo")) {
            return rootApp.callAppMethod("getUserInfo", psUserInfoType);
        }
    }  
    
    return null;
});